"use client";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminHeader } from "./admin-header";
import { AdminIcon } from "../ui/icon";
import type { AdminIconName } from "@/config/admin/icons";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { status, session, refreshSession, epoch } = useAdmin();
  const pathname = usePathname();
  const links = [
    { href: "/admin/orders", label: "Đơn hàng", icon: "orders" },
    { href: "/admin/stock", label: "Kho & giá", icon: "stock" },
    ...(session?.user.role === "owner"
      ? [{ href: "/admin/settings", label: "Cài đặt", icon: "settings" }]
      : []),
  ];
  return (
    <div className="admin-shell">
      <a className="admin-skip" href="#admin-main">
        Đến nội dung
      </a>
      <div className="admin-shell-header">
        <AdminHeader />
      </div>
      <main id="admin-main" className="admin-main" key={epoch}>
        {status === "ready" ? (
          children
        ) : status === "guest" ? (
          <section className="admin-empty">
            <h1>Phiên đã hết hạn</h1>
            <p>Đăng nhập lại để tiếp tục. Thao tác đang làm sẽ không tự gửi lại.</p>
            <a className="admin-button admin-button--primary" href="/admin/login">
              Đăng nhập
            </a>
          </section>
        ) : status === "unavailable" ? (
          <section className="admin-empty">
            <h1>Chưa kết nối được dịch vụ</h1>
            <p>Không thể xác minh phiên và quyền hiện tại.</p>
            <button
              type="button"
              className="admin-button"
              onClick={() => void refreshSession().catch(() => {})}
            >
              Thử lại
            </button>
          </section>
        ) : (
          <p className="admin-empty" role="status">
            Đang kiểm tra phiên…
          </p>
        )}
      </main>
      {status === "ready" ? (
        <div className="admin-navigation">
          <nav className="admin-dock" aria-label="Quản trị">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <a href={link.href} aria-current={active ? "page" : undefined} key={link.href}>
                  <AdminIcon name={`${link.icon}-${active ? "active" : "idle"}` as AdminIconName} />
                  <span>{link.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
