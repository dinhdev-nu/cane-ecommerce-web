import type { Locale } from "@/lib/storefront-locale";

const en = {
  support: "CANE support",
  loading: "Loading contact details…",
  unavailable: "Contact details are currently unavailable.",
  retry: "Try again",
};

export const shopCopy = {
  en,
  vi: {
    support: "Hỗ trợ từ CANE",
    loading: "Đang tải thông tin liên hệ…",
    unavailable: "Hiện chưa có thông tin liên hệ.",
    retry: "Thử tải lại",
  },
} satisfies Record<Locale, typeof en>;
