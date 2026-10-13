import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const root = new URL("../../", import.meta.url);
const manifest = JSON.parse(
  await readFile(new URL("docs/design/storefront-assets.json", root), "utf8"),
);
const entries = [...manifest.images, ...manifest.svgs, ...manifest.fonts];
const paths = new Set(),
  hashes = new Map();
for (const asset of entries) {
  if (
    !/^\/(images|svg|fonts)\/[a-zA-Z0-9/_-]+\.(png|svg|ttf)$/.test(asset.path)
  )
    throw Error(`Invalid asset path: ${asset.path}`);
  if (paths.has(asset.path))
    throw Error(`Duplicate manifest path: ${asset.path}`);
  paths.add(asset.path);
  const data = await readFile(new URL(`public${asset.path}`, root));
  const hash = createHash("sha256").update(data).digest("hex");
  if (
    hash !== asset.sha256 ||
    (asset.bytes !== undefined && data.length !== asset.bytes)
  )
    throw Error(`Asset differs from manifest: ${asset.path}`);
  if (/^\/svg\/products\/\d{2}-.+-light\.svg$/.test(asset.path)) {
    const svg = data.toString("utf8");
    if (/<image\b|data:image\//i.test(svg) || !/<path\b/.test(svg))
      throw Error(`Intro product must remain a real vector: ${asset.path}`);
  }
  if (hashes.has(hash))
    throw Error(`Duplicate assets: ${asset.path} / ${hashes.get(hash)}`);
  hashes.set(hash, asset.path);
}
async function verifyDirectory(path) {
  for (const entry of await readdir(new URL(`public${path}/`, root), {
    withFileTypes: true,
  })) {
    const child = `${path}/${entry.name}`;
    if (entry.isDirectory()) await verifyDirectory(child);
    // Font licenses and upstream METADATA.pb files are provenance, not extra runtime assets.
    else if (/\.(png|svg|ttf)$/i.test(entry.name) && !paths.has(child))
      throw Error(`Untracked design asset: ${child}`);
  }
}
for (const directory of ["/images", "/svg", "/fonts"])
  await verifyDirectory(directory);
console.log(
  `Verified ${manifest.images.length} PNG, ${manifest.svgs.length} SVG and ${manifest.fonts.length} fonts; hashes match, no duplicates or extra assets.`,
);
