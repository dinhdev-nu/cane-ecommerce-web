import type { Locale } from "@/lib/storefront-locale";

type TextPair = [string, string];

// Desktop uses the authored lines. Compact paragraphs reflow from the same words.
const en = {
  hero: {
    label: "Sweet Cane",
    heading: "SWEET CANE",
    description: "Sweet Cane — pressed fresh, pure cane",
    alt: "Fresh cane juice, bottled juice and cane tea",
    category: "Drinks · Tea · Snacks · More",
    pressed: ["PRESSED", "FRESH"] satisfies TextPair,
    pure: ["PURE", "CANE"] satisfies TextPair,
    left: [
      "Pressed fresh from sun-ripened cane,",
      "our signature juice brings a little",
      "sunshine to every sip.",
    ],
    right: [
      "Discover golden cane syrup, raw sugar",
      "and little sweet treats, all crafted",
      "from one extraordinary plant.",
    ],
  },
  classics: {
    label: "Our classics",
    kicker: "OUR CLASSICS",
    heading: ["FRESH · JUICY", "PURE CANE"] satisfies TextPair,
    intro: [
      "Freshly pressed cane juice, golden syrup, tea",
      "and naturally sweet treats — made for everyday refreshment.",
    ] satisfies TextPair,
    badge: "NEW",
    bottle: { name: "BOTTLED CANE JUICE", copy: "Fresh Purple Cane Juice · 300 ml" },
    candy: { name: "CANE CANDY", copy: "Sweet sugarcane treats · 150 g" },
  },
  fresh: {
    label: "Freshly pressed",
    kicker: "GOODNESS IN EVERY SIP",
    heading: "Sweet that feels good",
    benefits: ["ONE CANE\nMANY GOODNESS", "CLEAN SYRUP\nSWEET TREATS"] satisfies TextPair,
  },
  crafted: {
    label: "Crafted from cane",
    alt: "Fresh purple cane being pressed into juice",
  },
  pure: {
    label: "Pure goodness",
    kicker: "PURE GOODNESS",
    lines: ["EVERY STEM", "FULL OF", "NATURAL", "GOODNESS"],
  },
  travel: {
    label: "Take away",
    kicker: "TAKE AWAY",
    heading: "GOODNESS THAT\nTRAVELS WITH YOU",
    mobileHeading: "GOODNESS THAT\nTRAVELS WITH\nYOU",
    description: [
      "Fresh cane juice, tea, candy, and pure flavor treats,",
      "packed with care for wherever your day takes you.",
    ] satisfies TextPair,
    tagline: "A little sunshine, ready to go.",
    pickup: "In-store pickup details at checkout.",
  },
};

export const homeCopy = {
  en,
  vi: {
    hero: {
      label: "Sweet Cane",
      heading: "SWEET CANE",
      description: "Sweet Cane — nước mía tươi ép nguyên chất",
      alt: "Nước mía tươi, nước mía đóng chai và trà mía",
      category: "Nước mía · Trà mía · Kẹo mía",
      pressed: ["PRESSED", "FRESH"],
      pure: ["PURE", "CANE"],
      left: [
        "Ép từ những cây mía chín dưới nắng,",
        "nước mía đặc trưng của chúng tôi",
        "mang chút nắng vào từng ngụm.",
      ],
      right: [
        "Khám phá siro mía, đường thô",
        "và những món quà ngọt ngào, tất cả",
        "đều từ một loài cây đặc biệt.",
      ],
    },
    classics: {
      label: "Những món quen thuộc",
      kicker: "MÓN QUEN",
      heading: ["TƯƠI MÁT", "NGỌT VỊ MÍA"],
      intro: [
        "Nước mía mới ép, siro vàng óng, trà",
        "và những món ngọt tự nhiên cho ngày thêm sảng khoái.",
      ],
      badge: "MỚI",
      bottle: { name: "NƯỚC MÍA ĐÓNG CHAI", copy: "Nước mía tím tươi · 300 ml" },
      candy: { name: "KẸO MÍA", copy: "Kẹo ngọt từ mía · 150 g" },
    },
    fresh: {
      label: "Mía mới ép",
      kicker: "NGON TỪNG NGỤM",
      heading: "Ngọt ngào mát lành",
      benefits: ["MỘT CÂY MÍA\nBAO MÓN NGON", "SIRO MÍA\nKẸO NGỌT"],
    },
    crafted: {
      label: "Làm từ mía",
      alt: "Mía tím tươi đang được ép lấy nước",
    },
    pure: {
      label: "Vị ngon thuần khiết",
      kicker: "VỊ THUẦN KHIẾT",
      lines: ["MỖI CÂY MÍA", "GÓI TRỌN", "VỊ NGON", "TỰ NHIÊN"],
    },
    travel: {
      label: "Mang đi",
      kicker: "MANG ĐI",
      heading: "VỊ NGON THEO BẠN\nKHẮP MUÔN NƠI",
      mobileHeading: "VỊ NGON\nTHEO BẠN\nMUÔN NƠI",
      description: [
        "Nước mía tươi, trà, kẹo và quà vặt trọn vị,",
        "gói ghém cẩn thận để theo bạn đến mọi nơi.",
      ],
      tagline: "Mang theo một chút nắng.",
      pickup: "Xem cách nhận tại cửa hàng khi thanh toán.",
    },
  },
} satisfies Record<Locale, typeof en>;
