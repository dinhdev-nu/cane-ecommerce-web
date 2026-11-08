// Manual artwork export, never part of build/start or the browser bundle.
// Uses the local favicon master and Contact mascot; no fonts or network requests.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve("next/package.json"));
const sharp = nextRequire("sharp");
const app = new URL("../../src/app/", import.meta.url);
const publicSeo = new URL("../../public/seo/", import.meta.url);
await mkdir(publicSeo, { recursive: true });

const icon = await readFile(new URL("cane-favicon-source.png", import.meta.url));
const sizes = [16, 32, 48];
const frames = await Promise.all(
  sizes.map((size) => sharp(icon).resize(size, size).png().toBuffer()),
);
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
frames.forEach((frame, index) => {
  const entry = 6 + index * 16;
  directory[entry] = sizes[index];
  directory[entry + 1] = sizes[index];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(frame.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
await writeFile(new URL("favicon.ico", app), Buffer.concat([directory, ...frames]));
for (const [file, size, directory] of [
  ["cane-icon-192.png", 192, publicSeo],
  ["cane-icon-512.png", 512, publicSeo],
  ["apple-icon.png", 180, app],
]) {
  await sharp(icon)
    .resize(size, size)
    .flatten({ background: "#f6ebd6" })
    .png({ palette: true, colours: 256, effort: 10, dither: 0 })
    .toFile(fileURLToPath(new URL(file, directory)));
}

// Like CRAV: one complete mascot on a transparent canvas, without text or scenery.
// Trim the source's transparent padding so the figure itself is centered.
const mascotSource = fileURLToPath(
  new URL("../../public/images/storefront/contact-juice.webp", import.meta.url),
);
const mascot = await sharp(mascotSource)
  .trim({ threshold: 10 })
  .resize({ width: 600, height: 570, fit: "inside" })
  .png()
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: "#00000000" } })
  .composite([{ input: mascot, gravity: "centre" }])
  .png({ palette: true, colours: 256, effort: 10, dither: 0 })
  .toFile(fileURLToPath(new URL("cane-share.png", publicSeo)));
console.log("Exported CANE favicon, PNG app icons, Apple icon and 1200x630 share card.");
