export type ProductId =
  | "cane-juice-bottle"
  | "cane-juice-cup"
  | "cane-tea"
  | "cane-candy"
  | "cane-syrup"
  | "cane-molasses"
  | "raw-cane-sugar"
  | "whole-cane-sugar"
  | "cane-vinegar";

export type ProductImage = {
  src: string;
  width: number;
  height: number;
};

export type Product = {
  id: ProductId;
  name: string;
  description: string;
  /** Owner-approved pack size for one purchasable item. */
  unitLabel: string;
  image: ProductImage;
  format: string;
  use: string;
};
