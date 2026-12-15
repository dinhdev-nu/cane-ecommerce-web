import type { Locale } from "@/lib/storefront-locale";

const en = {
  heading: "404 — Page not found",
  description:
    "Looks like you took a wrong turn. Nothing sweet here :) Head back and taste some real Cane goodness!",
  lines: [
    "LOOKS LIKE YOU TOOK A WRONG TURN.",
    "NOTHING SWEET HERE :) HEAD BACK AND",
    "TASTE SOME REAL CANE GOODNESS!",
  ] satisfies [string, string, string],
  navigation: "Find your way back",
  home: "BACK HOME",
  products: "VIEW PRODUCTS",
  contact: "CONTACT",
};

export const notFoundCopy = {
  en,
  vi: {
    heading: "404 — Không tìm thấy trang",
    description: "Bạn rẽ nhầm rồi! Ở đây chẳng có món ngọt nào. Về CANE chọn món nhé!",
    lines: ["BẠN RẼ NHẦM RỒI!", "Ở ĐÂY CHẲNG CÓ MÓN NGỌT NÀO.", "VỀ CANE CHỌN MÓN NHÉ!"],
    navigation: "Tìm đường quay lại",
    home: "VỀ TRANG CHỦ",
    products: "XEM SẢN PHẨM",
    contact: "LIÊN HỆ",
  },
} satisfies Record<Locale, typeof en>;
