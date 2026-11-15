import { isVnd } from "@/lib/money";
import { object } from "@/services/http/json";

export type Price = {
  sku: string;
  priceVnd: number;
  availability: "paused" | "out" | "low" | "in_stock";
  deliveryScope: "city" | "near";
};
export type Prices = { serverTime: string; items: Price[] };

export function parsePrices(value: unknown, knownSkus: ReadonlySet<string>): Prices {
  const root = object(value);
  if (
    typeof root.serverTime !== "string" ||
    !Number.isFinite(Date.parse(root.serverTime)) ||
    !Array.isArray(root.items)
  )
    throw new TypeError("Invalid prices response");
  const seen = new Set<string>();
  const items: Price[] = [];
  for (const entry of root.items) {
    const item = object(entry);
    if (typeof item.sku !== "string" || seen.has(item.sku))
      throw new TypeError("Invalid price SKU");
    seen.add(item.sku);
    if (!knownSkus.has(item.sku)) continue;
    if (
      !isVnd(item.priceVnd, true) ||
      typeof item.availability !== "string" ||
      !["paused", "out", "low", "in_stock"].includes(item.availability) ||
      typeof item.deliveryScope !== "string" ||
      !["city", "near"].includes(item.deliveryScope)
    )
      throw new TypeError("Invalid price");
    items.push({
      sku: item.sku,
      priceVnd: item.priceVnd,
      availability: item.availability as Price["availability"],
      deliveryScope: item.deliveryScope as Price["deliveryScope"],
    });
  }
  return { serverTime: root.serverTime, items };
}
