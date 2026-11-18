import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AdminProvider } from "@/providers/admin/admin-provider";
import "@/styles/admin/theme.css";
import "@/styles/admin/globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-admin",
});
export const metadata: Metadata = {
  title: { default: "Cane · Quản trị", template: "%s · Cane quản trị" },
  robots: { index: false, follow: false, noarchive: true },
  referrer: "no-referrer",
};
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-cane-area="admin" className={inter.variable}>
      <body className="cane-admin">
        <AdminProvider>{children}</AdminProvider>
      </body>
    </html>
  );
}
