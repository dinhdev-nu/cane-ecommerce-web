import type { Locale } from "@/lib/storefront-locale";
import { validationCopy } from "./messages";
import type { CheckoutForm, OrderRequest, QuoteInput } from "./types";

export function emptyForm(): CheckoutForm {
  return {
    name: "",
    phone: "",
    email: "",
    note: "",
    fulfillmentMethod: "delivery",
    wardCode: "",
    line1: "",
    paymentMethod: "cod",
  };
}
const length = (value: string) => [...value].length;
// Match the single-address rules of input[type=email] before the browser shows its own message.
const emailPattern =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;

export function validateDetails(form: CheckoutForm, locale: Locale = "en"): Record<string, string> {
  const copy = validationCopy[locale];
  const errors: Record<string, string> = {};
  if (!form.name.trim() || length(form.name.trim()) > 100) errors["recipient.name"] = copy.name;
  if (
    !/^\+?\d{9,15}$/.test(form.phone.trim().replace(/[\s().-]/g, "")) ||
    length(form.phone.trim()) > 32
  )
    errors["recipient.phone"] = copy.phone;
  if (!emailPattern.test(form.email.trim()) || length(form.email.trim()) > 254)
    errors["recipient.email"] = copy.email;
  if (form.fulfillmentMethod === "delivery") {
    if (!form.wardCode) errors["address.wardCode"] = copy.ward;
    if (!form.line1.trim() || length(form.line1.trim()) > 500)
      errors["address.line1"] = copy.address;
  }
  if (length(form.note.trim()) > 1000) errors.note = copy.note;
  return errors;
}
export function quoteInput(
  form: CheckoutForm,
  lines: readonly { productId: string; quantity: number }[],
): QuoteInput | null {
  if (
    !lines.length ||
    (form.fulfillmentMethod === "delivery" && (!form.wardCode || !form.line1.trim()))
  )
    return null;
  return {
    items: lines.map((l) => ({ sku: l.productId, quantity: l.quantity })),
    fulfillmentMethod: form.fulfillmentMethod,
    address:
      form.fulfillmentMethod === "pickup"
        ? null
        : { wardCode: form.wardCode, line1: form.line1.trim() },
    paymentMethod: form.paymentMethod,
  };
}
export function orderRequest(form: CheckoutForm, input: QuoteInput, total: number): OrderRequest {
  return {
    ...input,
    recipient: {
      name: form.name.trim(),
      phone: form.phone.trim().replace(/[\s().-]/g, ""),
      email: form.email.trim().toLowerCase(),
    },
    note: form.note.trim() || null,
    expectedTotalVnd: total,
  };
}
