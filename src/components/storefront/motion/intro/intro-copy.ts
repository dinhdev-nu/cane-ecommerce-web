import type { Locale } from "@/lib/storefront-locale";

const en = {
  loading: "Loading CANE",
  progress: "Loading progress",
  captions: ["GATHERING THE SWEET STUFF…", "BREWING THE GOOD STUFF…", "READY, SET, CANE!"],
  fallback: "LET’S GO!",
};

export const introCopy = {
  en,
  vi: {
    loading: "Đang tải CANE",
    progress: "Tiến trình tải",
    captions: ["ĐANG GOM VỊ NGỌT…", "ĐANG PHA VỊ NGON…", "CANE SẴN SÀNG!"],
    fallback: "VÀO CANE THÔI!",
  },
} satisfies Record<Locale, typeof en>;
