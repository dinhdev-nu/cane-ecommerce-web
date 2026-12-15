import assert from "node:assert/strict";
import test from "node:test";
import {
  isEnglishPath,
  localizedPath,
  storefrontPathname,
} from "../../../src/lib/storefront-locale.ts";

test("English links keep anchors and queries without duplicating the language prefix", () => {
  for (const [path, english] of [
    ["/", "/en"],
    ["/#fresh", "/en#fresh"],
    ["/?from=menu", "/en?from=menu"],
    ["/products?sort=asc#product-cane-tea", "/en/products?sort=asc#product-cane-tea"],
    ["/orders/view#t=example", "/en/orders/view#t=example"],
  ]) {
    assert.equal(localizedPath(path, "vi"), path);
    assert.equal(localizedPath(path, "en"), english);
    assert.equal(localizedPath(english, "en"), english);
  }
  for (const link of ["#main", "//example.com", "https://example.com", "mailto:a@example.com"])
    assert.equal(localizedPath(link, "en"), link);
});

test("only a complete language segment identifies an English route", () => {
  assert.equal(isEnglishPath("/en/missing"), true);
  assert.equal(isEnglishPath("/energy"), false);
  assert.equal(storefrontPathname("/en"), "/");
  assert.equal(storefrontPathname("/en/orders/view"), "/orders/view");
  assert.equal(storefrontPathname("/orders/view"), "/orders/view");
  assert.equal(storefrontPathname("/energy"), "/energy");
});
