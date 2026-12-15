import type { Locale } from "@/lib/storefront-locale";
import { storefrontAssets as a } from "@/config/storefront/assets";
import type { DesignBox, DesignMatrix } from "@/components/storefront/ui/artboard";

import { journeyRouteAnchors } from "./journey-route";

export { journeyDesktopRoute } from "./journey-route";

// Seven approved destinations in Take Away, 259:107. Coordinates remain local to this artboard.
export type JourneyDestination = {
  name: string;
  englishName?: string;
  place: { src: string; width: number; height: number };
  product: { src: string; width: number; height: number };
  desktop: {
    place: DesignBox;
    product: DesignBox;
    productFit: "cover" | "contain";
    badge: DesignBox;
    label: DesignBox;
    labelMatrix: DesignMatrix;
    extra?: {
      asset: { src: string; width: number; height: number };
      box: DesignBox;
    };
  };
};
const authoredDestinations: readonly JourneyDestination[] = [
  {
    name: "SA PA",
    place: a.images["cane-06-sa-pa"],
    product: a.images["take-away-sa-pa-product"],
    desktop: {
      place: [1042.9282, 735.8349, 450.4775, 337.8581],
      product: [1031, 946.2002, 206, 193],
      productFit: "cover",
      badge: [1158, 758, 116.9, 56.2],
      label: [1172.9041, 761.5615, 88, 46],
      labelMatrix: [0.9945, -0.1045, 0.1045, 0.9945],
    },
  },
  {
    name: "HÀ NỘI",
    place: a.images["cane-06-ha-noi"],
    product: a.images["take-away-ha-noi-product"],
    desktop: {
      place: [315.9145, 1097.9901, 433.1712, 324.8784],
      product: [152, 1232.2002, 206, 172],
      productFit: "cover",
      badge: [385, 1115, 130.9, 56.2],
      label: [399.7704, 1119.0794, 102, 46],
      labelMatrix: [0.9976, -0.0698, 0.0698, 0.9976],
    },
  },
  {
    name: "HUẾ",
    place: a.images["cane-06-hue"],
    product: a.images["take-away-hue-product"],
    desktop: {
      place: [1052.4489, 1446.3291, 425.1022, 212.5511],
      product: [898, 1520.2002, 160, 199],
      productFit: "cover",
      badge: [1100, 1450, 87.9, 56.2],
      label: [1114.9638, 1453.3008, 59, 46],
      labelMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
      extra: {
        asset: a.images["cane-06-bat-duong"],
        box: [987.5828, 1609.358, 169.8592, 127.3944],
      },
    },
  },
  {
    name: "ĐÀ NẴNG",
    place: a.images["cane-06-da-nang"],
    product: a.images["take-away-da-nang-product"],
    desktop: {
      place: [229.6899, 1781.8297, 526.3888, 263.1944],
      product: [76.3963, 1881.159, 123.17, 184.636],
      productFit: "contain",
      badge: [136, 1800, 163.9, 56.2],
      label: [150.9638, 1803.3008, 135, 46],
      labelMatrix: [0.9925, -0.1219, 0.1219, 0.9925],
    },
  },
  {
    name: "NHA TRANG",
    place: a.images["cane-06-nha-trang"],
    product: a.images["sugar-cubes-and-leaves"],
    desktop: {
      place: [1058.6735, 2194.3148, 422.6535, 211.3267],
      product: [943, 2315.2002, 215, 136],
      productFit: "contain",
      badge: [1070, 2150, 203.9, 56.2],
      label: [1084.9041, 2153.5615, 175, 46],
      labelMatrix: [0.9945, -0.1045, 0.1045, 0.9945],
    },
  },
  {
    name: "TP. HỒ CHÍ MINH",
    englishName: "HO CHI MINH CITY",
    place: a.images["cane-06-tp-ho-chi-minh"],
    product: a.images["take-away-ho-chi-minh-product"],
    desktop: {
      place: [202.4035, 2557.6685, 555.1924, 277.5962],
      product: [59, 2640.2002, 158, 210],
      productFit: "contain",
      badge: [308, 2540.5492, 267.9, 56.2],
      label: [322.8393, 2544.3705, 239, 46],
      labelMatrix: [0.9962, -0.0872, 0.0872, 0.9962],
    },
  },
  {
    name: "CẦN THƠ",
    place: a.images["cane-06-can-tho"],
    product: a.images["take-away-can-tho-product"],
    desktop: {
      place: [806.122, 2924.3427, 483.8465, 241.9233],
      product: [648, 2969.2002, 172, 215],
      productFit: "cover",
      badge: [891, 2909.1364, 159.9, 56.2],
      label: [905.8393, 2912.9577, 131, 46],
      labelMatrix: [0.9962, -0.0872, 0.0872, 0.9962],
    },
  },
];

// Move the complete desktop group together. Mobile uses its existing flow layout.
const destinations: readonly JourneyDestination[] = authoredDestinations.map(
  (destination, index) => {
    const d = destination.desktop;
    const anchor = journeyRouteAnchors[index];
    const dx = anchor.x - (d.place[0] + d.place[2] / 2);
    const dy = anchor.y - (d.place[1] + d.place[3] / 2);
    const move = (box: DesignBox): DesignBox => [box[0] + dx, box[1] + dy, box[2], box[3]];
    return {
      ...destination,
      desktop: {
        ...d,
        place: move(d.place),
        product: move(d.product),
        badge: move(d.badge),
        label: move(d.label),
        ...(d.extra ? { extra: { ...d.extra, box: move(d.extra.box) } } : {}),
      },
    };
  },
);

export const journeyDestinations = {
  vi: destinations,
  en: destinations.map((stop) => (stop.englishName ? { ...stop, name: stop.englishName } : stop)),
} satisfies Record<Locale, readonly JourneyDestination[]>;
