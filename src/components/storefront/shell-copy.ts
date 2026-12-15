import type { Locale } from "@/lib/storefront-locale";

const en = {
  skipToContent: "Skip to content",
  shopNow: "SHOP NOW",
  scrollForMore: "SCROLL FOR MORE",
  classicsCarousel: "Our classics",
  pageTransition: "SWEETENING…",
  links: {
    home: "HOME",
    products: "PRODUCTS",
    about: "ABOUT",
    ourStory: "OUR STORY",
    takeAway: "TAKE AWAY",
    contact: "CONTACT",
  },
  header: {
    home: "CANE home",
    navigation: "Main navigation",
  },
  menu: {
    title: "CANE menu",
    close: "CLOSE",
    navigation: "Expanded navigation",
    tagline: "GOODNESS TRAVELS FURTHER",
    language: "Language",
    switchTo: "Switch to English",
    confirmChange: "Switching languages will clear the details you haven’t submitted. Continue?",
  },
  footer: {
    label: "Cane footer",
    navigation: "Footer",
    story: "STORY",
    copyright: "SWEETER TOMORROW.",
    tagline: "PURE CANE · FRESH PRESSED · EST. 2020",
    location: "HẠ LANG · ĐAN ĐIỀN · HUẾ, VIETNAM",
    followUs: "FOLLOW US",
    unconfirmedProfile: (name: string) => `${name} profile has not been confirmed`,
  },
};

export const shellCopy = {
  en,
  vi: {
    skipToContent: "Đến nội dung chính",
    shopNow: "MUA NGAY",
    scrollForMore: "CUỘN ĐỂ XEM THÊM",
    classicsCarousel: "Những món kinh điển của chúng tôi",
    pageTransition: "ĐANG THÊM VỊ NGỌT…",
    links: {
      home: "TRANG CHỦ",
      products: "SẢN PHẨM",
      about: "GIỚI THIỆU",
      ourStory: "CÂU CHUYỆN",
      takeAway: "MANG ĐI",
      contact: "LIÊN HỆ",
    },
    header: {
      home: "Trang chủ CANE",
      navigation: "Điều hướng chính",
    },
    menu: {
      title: "Menu CANE",
      close: "ĐÓNG",
      navigation: "Điều hướng mở rộng",
      tagline: "VỊ NGON ĐI XA HƠN",
      language: "Ngôn ngữ",
      switchTo: "Chuyển sang tiếng Việt",
      confirmChange: "Đổi ngôn ngữ sẽ xóa thông tin bạn đã nhập nhưng chưa gửi. Bạn vẫn muốn đổi?",
    },
    footer: {
      label: "Chân trang CANE",
      navigation: "Chân trang",
      story: "CÂU CHUYỆN",
      copyright: "NGÀY MAI NGỌT NGÀO HƠN.",
      tagline: "MÍA NGUYÊN CHẤT · ÉP TƯƠI · TỪ NĂM 2020",
      location: "HẠ LANG · ĐAN ĐIỀN · HUẾ, VIỆT NAM",
      followUs: "THEO DÕI CHÚNG TÔI",
      unconfirmedProfile: (name: string) => `Chưa xác nhận trang ${name}`,
    },
  },
} satisfies Record<Locale, typeof en>;
