import { readFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkCatalog } from "./catalog-contract.mjs";

const root = new URL("../../", import.meta.url);
const provenance = JSON.parse(
  await readFile(new URL("catalog-source.json", import.meta.url), "utf8"),
);
const filename =
  process.env.CANE_CATALOG_MANIFEST ??
  resolve(fileURLToPath(root), "../cane-api-springboot/target/catalog-contract.json");
const bytes = await readFile(filename); // Missing source is an error, also in CI.
if (createHash("sha256").update(bytes).digest("hex") !== provenance.sha256)
  throw Error("Backend catalog export SHA256 differs from pinned source");
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return { url: new URL(`src/${specifier.slice(2)}.ts`, root).href, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
try {
  const { products } = await import(
    pathToFileURL(resolve(fileURLToPath(root), "src/features/storefront/catalog/catalog.ts")).href
  );
  await checkCatalog(products, JSON.parse(bytes), provenance.revision, async (path) => {
    try {
      await access(new URL(`public${path}`, root));
      return true;
    } catch {
      return false;
    }
  });
  process.stdout.write(
    `Catalog verified: 9 SKUs/assets, backend ${provenance.revision}, SHA256 ${provenance.sha256}\n`,
  );
} finally {
  hook.deregister();
}
