/** Validate the actual FE catalog against the backend's compiled export. */
export async function checkCatalog(products, manifest, expectedRevision, assetExists) {
  if (
    manifest.schemaVersion !== 1 ||
    manifest.backendRevision !== expectedRevision ||
    !/^[0-9a-f]{40}$/.test(expectedRevision)
  )
    throw Error("Catalog provenance/revision mismatch");
  if (!Array.isArray(manifest.items) || manifest.items.length !== 9 || products.length !== 9)
    throw Error("Catalog must contain exactly nine SKUs");
  const backend = new Map();
  for (const item of manifest.items) {
    if (
      typeof item.sku !== "string" ||
      backend.has(item.sku) ||
      typeof item.unitLabel !== "string" ||
      !item.unitLabel.trim()
    )
      throw Error("Invalid/duplicate backend SKU");
    backend.set(item.sku, item);
  }
  const seen = new Set();
  for (const product of products) {
    if (seen.has(product.id) || !backend.has(product.id))
      throw Error("Duplicate/unknown frontend SKU");
    seen.add(product.id);
    if (product.unitLabel !== backend.get(product.id).unitLabel)
      throw Error(`Sale unit differs: ${product.id}`);
    const expected = `/images/products/${product.id}-cutout.png`;
    if (product.image.src !== expected || !(await assetExists(expected)))
      throw Error(`Missing/mismatched asset: ${product.id}`);
  }
}
