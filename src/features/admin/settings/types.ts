export type SettingsValues = {
  store: null | { name: string; address: string; openingHours: string; pickupGuidance: string };
  accepting_orders: boolean;
  enabled_payment_methods: ("cod" | "bank_transfer")[];
  shipping_fee_vnd: number | null;
  free_ship_threshold_vnd: number | null;
  delivery_zones: { wardCode: string; name: string; allowNear: boolean }[];
  bank_details: null | {
    bankCode: string;
    bankName: string;
    accountNo: string;
    accountName: string;
  };
  bank_auto_confirm: boolean;
  operator_can_confirm_bank: boolean;
  support: null | { phone: string; zaloUrl: string | null };
  owner_notify: null | { email: string | null; telegramChatId: string | null };
  low_stock_threshold: number;
  max_qty_per_sku: number;
  bank_hold_min: number;
  link_ttl_days: number;
  stale_alert_hours: number;
};
export type Settings = { values: SettingsValues; serverTime: string };
export type SettingsGroup = "store" | "delivery" | "payment" | "support" | "thresholds";
export const groups: Record<
  SettingsGroup,
  { title: string; description: string; keys: (keyof SettingsValues)[] }
> = {
  store: {
    title: "Cửa hàng",
    description: "Thông tin cửa hàng và nhận đơn mới",
    keys: ["store", "accepting_orders"],
  },
  delivery: {
    title: "Giao hàng",
    description: "Phí giao hàng và phường / xã hỗ trợ",
    keys: ["shipping_fee_vnd", "free_ship_threshold_vnd", "delivery_zones"],
  },
  payment: {
    title: "Thanh toán",
    description: "Phương thức, tài khoản và quyền xác nhận",
    keys: [
      "enabled_payment_methods",
      "bank_details",
      "bank_auto_confirm",
      "operator_can_confirm_bank",
    ],
  },
  support: {
    title: "Hỗ trợ & thông báo",
    description: "Liên hệ khách hàng và kênh nhận của chủ cửa hàng",
    keys: ["support", "owner_notify"],
  },
  thresholds: {
    title: "Ngưỡng vận hành",
    description: "Giới hạn số lượng, thời hạn và nhắc việc",
    keys: [
      "low_stock_threshold",
      "max_qty_per_sku",
      "bank_hold_min",
      "link_ttl_days",
      "stale_alert_hours",
    ],
  },
};
export function changedSettings(
  before: SettingsValues,
  after: SettingsValues,
  group: SettingsGroup,
) {
  return Object.fromEntries(
    groups[group].keys
      .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
      .map((key) => [key, after[key]]),
  );
}
