/** VND crosses the API as integer dong; never round or convert from cents. */
export function isVnd(value: unknown, positive = false): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= (positive ? 1 : 0);
}

const formatter = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
export function formatVnd(value: number): string {
  if (!isVnd(value)) throw new RangeError("Invalid VND amount");
  return `${formatter.format(value)}đ`;
}

export function lineAmount(price: unknown, quantity: number): number | null {
  if (!isVnd(price, true) || !Number.isSafeInteger(quantity) || quantity <= 0) return null;
  const amount = price * quantity;
  return isVnd(amount, true) ? amount : null;
}
