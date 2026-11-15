import { publicGet } from "@/services/http/public-client";
import { parseShop } from "./schema";
export const shopKey = ["storefront", "shop"] as const;
export async function getShop(signal?: AbortSignal) {
  return parseShop(await publicGet("/shop", signal));
}
