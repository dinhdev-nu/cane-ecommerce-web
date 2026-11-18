import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { access } from "node:fs/promises";
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/"))
      return {
        url: new URL(`../../../src/${specifier.slice(2)}.ts`, import.meta.url).href,
        shortCircuit: true,
      };
    return next(specifier, context);
  },
});
const { products } = await import("../../../src/features/storefront/catalog/catalog.ts");
const { adminCatalog, adminProduct } = await import("../../../src/config/admin/catalog.ts");
hook.deregister();
test("admin catalog uses the approved nine presentations/assets without importing storefront UI at runtime", async () => {
  assert.equal(Object.keys(adminCatalog).length, 9);
  assert.deepEqual(Object.keys(adminCatalog).sort(), products.map((item) => item.id).sort());
  for (const product of products) {
    const admin = adminProduct(product.id);
    assert.equal(admin.name, product.name);
    assert.equal(admin.unitLabel, product.unitLabel);
    assert.equal(admin.image, product.image.src);
    await access(new URL(`../../../public${admin.image}`, import.meta.url));
  }
  assert.throws(() => adminProduct("unknown-sku"));
});
