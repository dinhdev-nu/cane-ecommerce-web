import type { Metadata } from "next";
import { storefrontFontVariables } from "@/config/storefront/fonts";
import "@/styles/storefront/globals.css";

export const metadata: Metadata = {
  title: "CANE",
  description: "Pure goodness from cane.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${storefrontFontVariables} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
