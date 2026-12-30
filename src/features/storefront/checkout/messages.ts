import type { Locale } from "@/lib/storefront-locale";
import type { ItemError } from "./types";

type Copy = Record<Locale, string>;

// The API supplies stable codes for item issues, but field errors can be text in either language.
const messages = new Map<string, Copy>();
for (const [vi, en, ...aliases] of [
  [
    "CANE hiện không nhận đơn hàng mới.",
    "CANE is not accepting new orders right now.",
    "SHOP_NOT_ACCEPTING",
    "Shop is not accepting new orders.",
  ],
  [
    "CANE chưa giao đến địa chỉ này.",
    "Delivery is not supported in this area.",
    "DELIVERY_NOT_SUPPORTED",
    "Khu vực này chưa hỗ trợ giao hàng.",
    "Delivery is unavailable for this address.",
  ],
  ["CANE chưa giao đến địa chỉ này.", "Delivery is unsupported."],
  ["Phương thức thanh toán này hiện không khả dụng.", "Payment method is unavailable."],
  ["Hiện chưa thể nhận tại cửa hàng.", "Pickup is unavailable."],
  [
    "Sản phẩm này hiện không có sẵn.",
    "Item is unavailable.",
    "ITEM_UNAVAILABLE",
    "An item is unavailable.",
  ],
  ["Số lượng vượt quá giới hạn cho mỗi sản phẩm.", "Quantity exceeds the per-item limit."],
  [
    "Không đủ hàng.",
    "Insufficient stock.",
    "INSUFFICIENT_STOCK",
    "An item has insufficient stock.",
  ],
  [
    "Chọn nhận tại cửa hàng hoặc chọn phường, xã có hỗ trợ giao sản phẩm này.",
    "Choose pickup or a supported delivery ward for this item.",
    "OUTSIDE_NEAR_AREA",
    "This item cannot be delivered to the selected ward.",
  ],
  [
    "Chọn từ 1 đến 9 sản phẩm khác nhau.",
    "Use between one and nine unique items.",
    "Cần từ 1 đến 9 SKU duy nhất.",
  ],
  [
    "Để trống địa chỉ khi nhận tại cửa hàng.",
    "Leave the address blank for pickup.",
    "Pickup requires a null address.",
  ],
  ["Giá trị này không được hỗ trợ.", "Unsupported value."],
  [
    "Vui lòng điền thông tin trong giới hạn ký tự.",
    "This field is empty or exceeds the length limit.",
    "Chuỗi trống hoặc vượt giới hạn độ dài.",
  ],
  ["Địa chỉ email không hợp lệ.", "Invalid email address."],
  ["Số điện thoại cần 9–15 chữ số.", "A phone number must have 9–15 digits."],
  [
    "Mỗi sản phẩm chỉ được xuất hiện một lần.",
    "Duplicate items are not allowed.",
    "Duplicate SKUs are not allowed.",
    "SKU không được trùng.",
  ],
  [
    "Số đã nhập nằm ngoài giới hạn cho phép.",
    "Number outside the allowed range.",
    "Số nguyên nằm ngoài miền cho phép.",
  ],
  ["Số lượng không được âm.", "Quantity cannot be negative."],
  [
    "Thông tin không đúng định dạng.",
    "Invalid data type or structure.",
    "Kiểu hoặc cấu trúc dữ liệu không hợp lệ.",
  ],
  [
    "Thông tin không hợp lệ.",
    "Invalid field value.",
    "Invalid input.",
    "Trường dữ liệu không hợp lệ.",
    "Dữ liệu gửi lên không hợp lệ.",
  ],
] satisfies [vi: string, en: string, ...aliases: string[]][]) {
  const copy = { vi, en };
  for (const key of [vi, en, ...aliases]) messages.set(key, copy);
}

const validationEn = {
  name: "Enter a name of up to 100 characters.",
  phone: "Enter a valid phone number (9–15 digits).",
  email: "Enter a valid email for order updates.",
  ward: "Choose a delivery ward.",
  address: "Enter a delivery address of up to 500 characters.",
  note: "Use up to 1000 characters.",
};
export const validationCopy = {
  en: validationEn,
  vi: {
    name: "Nhập họ tên, tối đa 100 ký tự.",
    phone: "Nhập số điện thoại hợp lệ (9–15 chữ số).",
    email: "Nhập đủ địa chỉ email, ví dụ minhan@example.com.",
    ward: "Chọn phường hoặc xã giao hàng.",
    address: "Nhập địa chỉ giao hàng, tối đa 500 ký tự.",
    note: "Nhập tối đa 1000 ký tự.",
  },
} satisfies Record<Locale, typeof validationEn>;

const en = {
  checkItem: "Please check this item.",
  checkField: "Please check this information.",
  outOfStock: "Out of stock.",
  remainingStock: (available: number) =>
    `Only ${available} ${available === 1 ? "item" : "items"} left.`,
  item: (index: number) => `Item ${index}`,
  quantity: " · Quantity",
  productCode: " · Product code",
  orderDetails: "Order details",
  unconfirmed: "We could not confirm the result. Retry with the original request below.",
  notPlaced: "The order was not placed. Review the issues and try again.",
};
const errorCopy = {
  en,
  vi: {
    checkItem: "Vui lòng kiểm tra lại sản phẩm này.",
    checkField: "Vui lòng kiểm tra lại thông tin này.",
    outOfStock: "Đã hết hàng.",
    remainingStock: (available: number) => `Chỉ còn ${available} sản phẩm.`,
    item: (index: number) => `Sản phẩm ${index}`,
    quantity: " · Số lượng",
    productCode: " · Mã sản phẩm",
    orderDetails: "Thông tin đơn hàng",
    unconfirmed: "Chưa thể xác nhận kết quả. Hãy gửi lại yêu cầu ban đầu ở bên dưới.",
    notPlaced: "Chưa đặt được đơn hàng. Hãy kiểm tra các lỗi và thử lại.",
  },
} satisfies Record<Locale, typeof en>;

const orderErrors = new Map<string, Copy>([
  [
    "QUOTE_CHANGED",
    { vi: "Vui lòng xác nhận tổng tiền mới.", en: "Please confirm the updated total." },
  ],
  [
    "REQUEST_IN_PROGRESS",
    {
      vi: "Yêu cầu ban đầu của bạn vẫn đang được xử lý.",
      en: "Your original request is still processing.",
    },
  ],
  [
    "RATE_LIMITED",
    {
      vi: "Bạn gửi yêu cầu quá nhanh. Vui lòng chờ rồi thử lại.",
      en: "Too many requests. Please wait before trying again.",
    },
  ],
  [
    "SERVICE_UNAVAILABLE",
    {
      vi: "Hệ thống tạm thời không khả dụng. Vui lòng thử lại sau.",
      en: "The service is temporarily unavailable. Please try the same request again later.",
    },
  ],
  [
    "IDEMPOTENCY_MISMATCH",
    {
      vi: "Thông tin không khớp với yêu cầu ban đầu. Hãy liên hệ CANE để kiểm tra đơn hàng.",
      en: "The details differ from the original request. Contact CANE to check your order.",
    },
  ],
]);

export function checkoutMessage(locale: Locale, message: string, itemCode?: string) {
  // INVALID_INPUT covers several issues. Prefer a specific message when no unique code is known.
  const known = (itemCode ? messages.get(itemCode) : undefined) ?? messages.get(message.trim());
  if (known) return known[locale];
  const copy = errorCopy[locale];
  return itemCode ? copy.checkItem : copy.checkField;
}

export function checkoutItemMessage(
  locale: Locale,
  { code, message, available }: ItemError,
  requested?: { quantity: number; unitLabel?: string },
) {
  if (code !== "INSUFFICIENT_STOCK") return checkoutMessage(locale, message, code);
  const copy = errorCopy[locale];
  if (available !== undefined)
    return available === 0 ? copy.outOfStock : copy.remainingStock(available);
  // The pack label includes its size. The requested quantity counts packs.
  if (requested?.unitLabel) {
    const unit = requested.unitLabel.split(/\s+\d/, 1)[0].toLowerCase();
    return locale === "vi"
      ? "Không đủ " + requested.quantity + " " + unit + "."
      : "Not enough stock for " +
          requested.quantity +
          " " +
          unit +
          (requested.quantity === 1 ? "." : unit.endsWith("ch") ? "es." : "s.");
  }
  return checkoutMessage(locale, message, code);
}

const fields = new Map<string, Copy>([
  ["recipient.name", { vi: "Họ tên", en: "Full name" }],
  ["recipient.phone", { vi: "Số điện thoại", en: "Phone number" }],
  ["recipient.email", { vi: "Email", en: "Email" }],
  ["recipient", { vi: "Người nhận", en: "Recipient" }],
  ["address.wardCode", { vi: "Phường, xã", en: "Delivery ward" }],
  ["address.line1", { vi: "Số nhà và tên đường", en: "Street address" }],
  ["address", { vi: "Địa chỉ", en: "Address" }],
  ["note", { vi: "Ghi chú", en: "Order note" }],
  ["paymentMethod", { vi: "Phương thức thanh toán", en: "Payment method" }],
  ["fulfillmentMethod", { vi: "Cách nhận hàng", en: "Delivery or pickup" }],
  ["items", { vi: "Sản phẩm", en: "Items" }],
  ["expectedTotalVnd", { vi: "Tổng tiền dự kiến", en: "Expected total" }],
  ["totalVnd", { vi: "Tổng tiền", en: "Total" }],
  ["shop", { vi: "Cửa hàng", en: "Shop" }],
  ["body", { vi: "Đơn hàng", en: "Order" }],
  ["query", { vi: "Yêu cầu", en: "Request" }],
  ["Idempotency-Key", { vi: "Mã yêu cầu", en: "Request reference" }],
]);

export function checkoutField(locale: Locale, field: string) {
  const copy = errorCopy[locale];
  const item = /^items\[(\d+)\](?:\.(quantity|sku))?$/.exec(field);
  if (item) {
    const name = copy.item(Number(item[1]) + 1);
    if (item[2] === "quantity") return name + copy.quantity;
    if (item[2] === "sku") return name + copy.productCode;
    return name;
  }
  return fields.get(field)?.[locale] ?? copy.orderDetails;
}

export function orderErrorMessage(locale: Locale, code: string, pending: boolean) {
  const copy = errorCopy[locale];
  return orderErrors.get(code)?.[locale] ?? (pending ? copy.unconfirmed : copy.notPlaced);
}
