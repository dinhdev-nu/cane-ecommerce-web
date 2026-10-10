import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

// The imported gaze SVGs contain only matrix-transformed groups and paths.
// Reuse the original paths as external SVG symbols; ship only their per-state matrices.
const root = new URL("../../", import.meta.url);
const states = [
  "Rest",
  "Center",
  "UpLeft",
  "Up",
  "UpRight",
  "Left",
  "Right",
  "DownLeft",
  "Down",
  "DownRight",
];
const ids = [
  "gaze-eye-left",
  "gaze-pupil-left",
  "gaze-eye-right",
  "gaze-pupil-right",
  "gaze-brow-left",
  "gaze-brow-right",
];
const identity = [1, 0, 0, 1, 0, 0];
function multiply(a, b) {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}
function paths(svg) {
  const stack = [identity],
    found = [];
  for (const match of svg.matchAll(/<g\b[^>]*>|<\/g>|<path\b[^>]*\/>/g)) {
    const tag = match[0];
    if (tag === "</g>") {
      stack.pop();
      continue;
    }
    if (tag.startsWith("<g")) {
      const m = tag.match(/transform="matrix\(([^)]+)\)"/);
      const local = m ? m[1].split(/[ ,]+/).map(Number) : identity;
      if (local.length !== 6 || local.some((n) => !Number.isFinite(n)))
        throw Error("Unsupported gaze transform");
      stack.push(multiply(stack.at(-1), local));
    } else if (!tag.includes('fill-opacity="0.0001"')) {
      found.push({
        tag,
        d: tag.match(/\bd="([^"]+)"/)[1],
        matrix: stack.at(-1).map((n) => +n.toFixed(6)),
      });
    }
  }
  if (found.length !== ids.length)
    throw Error(`Expected six gaze paths, received ${found.length}`);
  return found;
}
const matrices = {};
let restSvg, reference;
for (const state of states) {
  const slug = state.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  const svg = await readFile(
    new URL(`public/svg/decorations/gaze/gaze-${slug}.svg`, root),
    "utf8",
  );
  const art = paths(svg);
  if (!reference) {
    reference = art;
    restSvg = svg;
  }
  if (art.some((path, i) => path.d !== reference[i].d))
    throw Error(
      `Gaze ${state} changes path geometry; update the renderer before preparing symbols`,
    );
  matrices[state] = art.map((path) => path.matrix);
}
reference.forEach((path, i) => {
  if (!path.tag.includes(`id="${ids[i]}"`))
    restSvg = restSvg.replace(
      path.tag,
      path.tag.replace("<path ", `<path id="${ids[i]}" `),
    );
});
await writeFile(
  new URL("public/svg/decorations/gaze/gaze-rest.svg", root),
  restSvg,
);
await writeFile(
  new URL("src/lib/motion/gaze.ts", root),
  `// Generated from Figma gaze variants 626:5744–626:5753. Run scripts/design/prepare-gaze.mjs.\nexport const gazePathIds = [\n${ids.map((id) => `  ${JSON.stringify(id)},`).join("\n")}\n] as const;\nexport const gazeMatrices = {\n${states.map((state) => `  ${state}: [\n${matrices[state].map((matrix) => `    [${matrix.join(", ")}],`).join("\n")}\n  ],`).join("\n")}\n} as const;\nexport type GazeState = keyof typeof gazeMatrices;\n`,
);
const manifestFile = new URL("docs/design/storefront-assets.json", root);
const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
const entry = manifest.svgs.find(
  (asset) => asset.path === "/svg/decorations/gaze/gaze-rest.svg",
);
if (!entry) throw Error("Missing gaze provenance");
entry.bytes = Buffer.byteLength(restSvg);
entry.sha256 = createHash("sha256").update(restSvg).digest("hex");
await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
console.log("Prepared six original gaze paths and ten transform states.");
