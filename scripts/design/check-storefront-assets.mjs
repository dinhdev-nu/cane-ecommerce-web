import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { auditPublicAssets } from "./audit-public-assets.mjs";

const root = new URL("../../", import.meta.url);
const manifest = JSON.parse(
  await readFile(new URL("docs/design/storefront-assets.json", root), "utf8"),
);
const adminManifest = JSON.parse(
  await readFile(new URL("docs/design/admin-assets.json", root), "utf8"),
);
const adminEntries = adminManifest.assets.map((asset) => {
  if (!/^[a-z0-9]+\.svg$/.test(asset.file) || !/^\d+:\d+$/.test(asset.sourceNode))
    throw Error("Invalid admin asset provenance");
  return { path: `/svg/admin/${asset.file}`, sha256: asset.sha256 };
});
const entries = [...manifest.images, ...manifest.svgs, ...manifest.fonts, ...adminEntries];
const paths = new Set(),
  hashes = new Map();
for (const asset of entries) {
  if (!/^\/(images|svg|fonts)\/[a-zA-Z0-9/_-]+\.(png|webp|svg|ttf|woff2)$/.test(asset.path))
    throw Error(`Invalid asset path: ${asset.path}`);
  if (paths.has(asset.path)) throw Error(`Duplicate manifest path: ${asset.path}`);
  paths.add(asset.path);
  const data = await readFile(new URL(`public${asset.path}`, root));
  const hash = createHash("sha256").update(data).digest("hex");
  if (hash !== asset.sha256 || (asset.bytes !== undefined && data.length !== asset.bytes))
    throw Error(`Asset differs from manifest: ${asset.path}`);
  if (/^\/svg\/products\/\d{2}-.+-light\.svg$/.test(asset.path)) {
    const svg = data.toString("utf8");
    if (/<image\b|data:image\//i.test(svg) || !/<path\b/.test(svg))
      throw Error(`Intro product must remain a real vector: ${asset.path}`);
  }
  if (hashes.has(hash)) throw Error(`Duplicate assets: ${asset.path} / ${hashes.get(hash)}`);
  hashes.set(hash, asset.path);
}
async function verifyDirectory(path) {
  for (const entry of await readdir(new URL(`public${path}/`, root), {
    withFileTypes: true,
  })) {
    const child = `${path}/${entry.name}`;
    if (entry.isDirectory()) await verifyDirectory(child);
    // Font licenses and upstream METADATA.pb files are provenance, not extra runtime assets.
    else if (/\.(png|webp|svg|ttf|woff2)$/i.test(entry.name) && !paths.has(child))
      throw Error(`Untracked design asset: ${child}`);
  }
}
for (const directory of ["/images", "/svg", "/fonts"]) await verifyDirectory(directory);
const inventory = await auditPublicAssets();
if (inventory.missingReferences.length)
  throw Error(`Missing public assets: ${inventory.missingReferences.join(", ")}`);
const unused = inventory.assets.filter((asset) => asset.status === "unused");
if (unused.length)
  throw Error(`Unused public assets: ${unused.map((asset) => asset.path).join(", ")}`);
if (inventory.duplicates.length)
  throw Error(`Duplicate public files: ${JSON.stringify(inventory.duplicates)}`);
if (inventory.dynamicAccesses.length)
  console.warn("Dynamic asset keys retained conservatively:", inventory.dynamicAccesses);
console.log(
  `Verified storefront ${manifest.images.length} images, ${manifest.svgs.length} SVG, ${manifest.fonts.length} fonts and ${adminEntries.length} separate admin SVG; hashes match, no duplicates, missing, unused or extra assets (${(inventory.bytes / 1_000_000).toFixed(2)} MB in public).`,
);
