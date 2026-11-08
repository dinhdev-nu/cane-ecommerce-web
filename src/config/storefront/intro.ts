import { storefrontAssets } from "./assets";

/** Reuse the approved vector artwork; keys match the animated Figma instances. */
export const introVectors: Record<
  string,
  { src: string; viewBox: readonly number[]; figmaNodeId: string }
> = {
  "587:17893": storefrontAssets.products["cane-juice-bottle"].light,
  "587:18359": storefrontAssets.products["cane-vinegar"].light,
  "587:18842": storefrontAssets.products["cane-molasses"].light,
  "587:19315": storefrontAssets.products["cane-syrup"].light,
  "587:19827": storefrontAssets.products["cane-tea"].light,
  "587:20351": storefrontAssets.products["cane-candy"].light,
  "587:20854": storefrontAssets.products["raw-cane-sugar"].light,
  "587:21433": storefrontAssets.products["whole-cane-sugar"].light,
  "587:21999": storefrontAssets.products["cane-juice-cup"].light,
};
