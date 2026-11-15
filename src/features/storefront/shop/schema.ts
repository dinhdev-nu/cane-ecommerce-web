import { isVnd } from "@/lib/money";
import { object, boolean, nullableText } from "@/services/http/json";

export function parseShop(value: unknown) {
  const root = object(value);
  const support = root.support === null ? null : object(root.support);
  const bankConfirmationMode = root.bankConfirmationMode;
  if (
    !Array.isArray(root.enabledPaymentMethods) ||
    root.enabledPaymentMethods.some((method) => !["cod", "bank_transfer"].includes(method)) ||
    typeof bankConfirmationMode !== "string" ||
    (bankConfirmationMode !== "manual" && bankConfirmationMode !== "auto") ||
    !Array.isArray(root.deliveryZones) ||
    !isVnd(root.maxQtyPerSku, true) ||
    (root.shippingFeeVnd !== null && !isVnd(root.shippingFeeVnd)) ||
    (root.freeShipThresholdVnd !== null && !isVnd(root.freeShipThresholdVnd))
  )
    throw new TypeError("Invalid shop response");
  return {
    storeName: nullableText(root.storeName),
    address: nullableText(root.address),
    openingHours: nullableText(root.openingHours),
    pickupGuidance: nullableText(root.pickupGuidance),
    acceptingOrders: boolean(root.acceptingOrders),
    deliveryEnabled: boolean(root.deliveryEnabled),
    enabledPaymentMethods: root.enabledPaymentMethods as ("cod" | "bank_transfer")[],
    bankConfirmationMode,
    shippingFeeVnd: root.shippingFeeVnd as number | null,
    freeShipThresholdVnd: root.freeShipThresholdVnd as number | null,
    maxQtyPerSku: root.maxQtyPerSku,
    deliveryZones: root.deliveryZones.map((entry) => {
      const zone = object(entry);
      if (
        typeof zone.wardCode !== "string" ||
        !zone.wardCode.trim() ||
        typeof zone.name !== "string" ||
        !zone.name.trim()
      )
        throw new TypeError("Invalid delivery zone");
      return { wardCode: zone.wardCode, name: zone.name, allowNear: boolean(zone.allowNear) };
    }),
    support: support
      ? { phone: nullableText(support.phone), zaloUrl: nullableText(support.zaloUrl) }
      : null,
  };
}
export type Shop = ReturnType<typeof parseShop>;

export function supportHref(
  value: string | null | undefined,
  kind: "phone" | "zalo",
): string | undefined {
  if (!value) return undefined;
  if (kind === "phone") return /^\+?\d{9,15}$/.test(value) ? `tel:${value}` : undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
