import { getStorefrontSite, storefrontBrand } from "./site";
import { localizedPath, type Locale } from "@/lib/storefront-locale";

const description =
  "Khám phá nước mía tươi, trà mía, siro và các món ngọt tự nhiên của CANE. Tìm món uống hay món ăn ngọt ngào tiếp theo mà bạn yêu thích.";
const vietnamesePages = {
  home: { title: "CANE | Nước mía tươi và các món ngọt", description },
  products: {
    title: "Nước mía, trà mía và các món ngọt",
    description:
      "Khám phá bộ sưu tập nước mía, trà mía, siro và các món ngọt của CANE. Tìm món uống tươi mát hay món ăn ngọt tự nhiên mà bạn yêu thích.",
  },
  contact: {
    title: "Liên hệ",
    description:
      "Có ý tưởng ngọt ngào nào không? Hãy liên hệ CANE để đặt câu hỏi, góp ý và hợp tác. Cùng nhau làm nên điều tốt đẹp nhé.",
  },
  ourStory: {
    title: "Câu chuyện của chúng tôi",
    description:
      "Khám phá cách CANE tìm thêm nhiều cách thưởng thức mía, từ cây mía thân quen đến những hương vị và con người phía sau từng gói sản phẩm.",
  },
};

type PageText = { title: string; description: string };
type SiteCopy = {
  pages: Record<keyof typeof storefrontBrand.pages, PageText>;
  shareAlt: string;
  notFound: string;
  privacy: PageText;
  order: PageText;
};

// The policy and private order pages are outside the public sitemap.
export const siteCopy = {
  en: {
    pages: storefrontBrand.pages,
    shareAlt: storefrontBrand.images.share.alt,
    notFound: storefrontBrand.notFound.description,
    privacy: {
      title: "Personal Data Policy",
      description: "How CANE processes, stores and deletes personal data when you place an order.",
    },
    order: {
      title: "Your order",
      description: "View your order with your private link.",
    },
  },
  vi: {
    pages: vietnamesePages,
    shareAlt: "Linh vật nước mía CANE giơ ngón tay cái",
    notFound: "Có vẻ bạn đã rẽ nhầm. Quay về thưởng thức vị ngon đích thực của CANE nhé.",
    privacy: {
      title: "Chính sách dữ liệu cá nhân",
      description: "Cách CANE xử lý, lưu giữ và xóa dữ liệu cá nhân khi khách đặt hàng.",
    },
    order: {
      title: "Đơn hàng của bạn",
      description: "Xem đơn hàng bằng liên kết riêng của bạn.",
    },
  },
} satisfies Record<Locale, SiteCopy>;

export function localizedSite(locale: Locale) {
  const site = getStorefrontSite();
  const copy = siteCopy[locale];
  function page(key: keyof typeof site.pages) {
    return {
      ...copy.pages[key],
      path: localizedPath(site.pages[key].path, locale),
    };
  }
  return {
    ...site,
    language: locale,
    locale: locale === "vi" ? "vi_VN" : site.locale,
    description: copy.pages.home.description,
    images: {
      ...site.images,
      share: {
        ...site.images.share,
        alt: copy.shareAlt,
      },
    },
    pages: {
      home: page("home"),
      products: page("products"),
      contact: page("contact"),
      ourStory: page("ourStory"),
    },
    notFound: {
      ...site.notFound,
      description: copy.notFound,
    },
  };
}
