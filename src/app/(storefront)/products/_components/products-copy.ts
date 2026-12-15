import type { Locale } from "@/lib/storefront-locale";

const en = {
  hero: {
    label: "Fresh sips. Sweet bites. — CANE products",
    headline: "FRESH SIPS.\nSWEET BITES.",
  },
  catalog: {
    label: "Our finest cane picks",
    kicker: "THE BEST",
    heading: ["OUR FINEST", "CANE PICKS"] satisfies [string, string],
    count: (total: number) => `${total} ITEMS`,
  },
};

export const productsCopy = {
  en,
  vi: {
    hero: {
      label: "Ngụm mát. Miếng ngọt. — Sản phẩm CANE",
      headline: "NGỤM MÁT.\nMIẾNG NGỌT.",
    },
    catalog: {
      label: "Món từ mía tuyển chọn",
      kicker: "NGON NHẤT",
      heading: ["MÓN TỪ MÍA", "TUYỂN CHỌN"],
      count: (total: number) => `${total} MÓN`,
    },
  },
} satisfies Record<Locale, typeof en>;
