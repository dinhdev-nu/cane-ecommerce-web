import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:language(en)?/orders/view",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
  async rewrites() {
    const upstream = process.env.CANE_API_UPSTREAM;
    if (!upstream) return [];
    const url = new URL(upstream);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      throw new Error(
        "CANE_API_UPSTREAM must be a trusted HTTP(S) origin without credentials or path",
      );
    return [
      "shop",
      "prices",
      "checkout/quote",
      "orders",
      "guest/order",
      "guest/order/cancel-request",
      "admin/me",
      "admin/auth/login",
      "admin/auth/logout",
      "admin/orders",
      "admin/orders/:id",
      ...[
        "prepare",
        "ship",
        "ready-for-pickup",
        "hand-over",
        "deliver",
        "delivery-issue",
        "close-delivery-issue",
        "cancel",
        "confirm-payment",
        "resend-link",
      ].map((action) => `admin/orders/:id/${action}`),
      "admin/payments",
      "admin/payments/:id/resolve",
      "admin/payments/:id/confirm-refund",
      "admin/skus",
      "admin/skus/:sku",
      "admin/stock-adjustments",
      "admin/stock-movements",
      "admin/settings",
    ].map((route) => ({
      source: `/api/v1/${route}`,
      destination: `${url.origin}/api/v1/${route}`,
    }));
  },
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    rules: {
      // Only the Tailwind entry needs this loader. Rewriting *.module.css as
      // plain CSS strips its class exports and breaks component styles.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
