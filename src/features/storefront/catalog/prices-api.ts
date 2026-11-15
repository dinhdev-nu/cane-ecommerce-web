import { publicGet } from "@/services/http/public-client";
import { products } from "./catalog";
import { parsePrices } from "./prices-schema";

const skus = new Set(products.map(({ id }) => id));
export const pricesKey = ["storefront", "prices"] as const;
export async function getPrices(signal?: AbortSignal) {
  return parsePrices(await publicGet("/prices", signal), skus);
}
