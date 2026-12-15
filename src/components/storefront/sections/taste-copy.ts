import type { Locale } from "@/lib/storefront-locale";

const en = {
  label: "Taste the goodness",
  kicker: "TAKE A BRIGHTER DAY",
  heading: "TASTE THE\nGOODNESS",
  body: [
    "PURE FLAVOR. REAL BENEFITS.",
    "MORE GOOD TOGETHER FROM CANE",
    "IN EVERY SIP AND BITE.",
  ] satisfies [string, string, string],
  people: ["SWEET", "PEOPLE", "HAPPIER", "DAYS"],
  drink: ["MORE", "THAN A DRINK"] satisfies [string, string],
  alt: "Enjoying fresh cane juice",
};

export const tasteCopy = {
  en,
  vi: {
    label: "Thưởng thức vị ngon",
    kicker: "ĐÓN NGÀY TƯƠI SÁNG HƠN",
    heading: "NẾM TRỌN\nVỊ NGON",
    body: [
      "VỊ THUẦN KHIẾT. LỢI ÍCH THẬT.",
      "BAO ĐIỀU LÀNH TỪ MÍA HỘI TỤ",
      "TRONG TỪNG NGỤM, TỪNG MIẾNG.",
    ],
    people: ["MÍA", "NGỌT", "CƯỜI", "TƯƠI"],
    drink: ["ĐÂU CHỈ", "LÀ NƯỚC MÍA!"],
    alt: "Cô gái uống nước mía tươi giữa ruộng mía",
  },
} satisfies Record<Locale, typeof en>;
