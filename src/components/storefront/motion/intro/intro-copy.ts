import type { Locale } from "@/lib/storefront-locale";
import { initialIntroMarkup } from "@/lib/motion/intro-config";

const en = {
  loading: "Loading Cane",
  progress: "Loading progress",
  // The animation export already contains the English captions in playback order.
  captions: initialIntroMarkup.captions.map(({ text }) => text),
};

export const introCopy = {
  en,
  vi: {
    loading: "Đang tải CANE",
    progress: "Tiến trình tải",
    captions: [
      "ĐANG GÓP NHẶT VỊ NGỌT...",
      "ĐANG ĐÓNG CHAI CHÚT NẮNG...",
      "ĐANG PHA VỊ NGON...",
      "ĐANG MỞ GÓI NIỀM VUI...",
      "GIỮ TRỌN VỊ NGUYÊN BẢN...",
      "ĐANG RÓT TỪNG GIỌT VÀNG...",
      "THÊM MỘT NGỤM NẮNG NỮA...",
      "SẴN SÀNG, BẮT ĐẦU, CANE!",
    ],
  },
} satisfies Record<Locale, typeof en>;
