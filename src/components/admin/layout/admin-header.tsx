"use client";
import { useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { logout } from "@/features/admin/auth/api";
import { AdminIcon } from "../ui/icon";
import { AdminError } from "../ui/notice";
import { AdminPopover } from "../ui/popover";
import { usePathname } from "next/navigation";
import { AdminDialog } from "../ui/dialog";
import { useAdminNavigationGuard, useAdminDiscard } from "@/providers/admin/navigation-provider";

function subscribeClock(listener: () => void) {
  const id = setInterval(listener, 60000);
  return () => clearInterval(id);
}
function day() {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}
export function AdminHeader({ login = false }: { login?: boolean }) {
  const { session, client } = useAdmin();
  const pathname = usePathname();
  const hasUnsaved = useAdminNavigationGuard();
  const discard = useAdminDiscard();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const queries = useQueryClient();
  const date = useSyncExternalStore(subscribeClock, day, () => "");
  const [pending, setPending] = useState(false),
    [error, setError] = useState<unknown>(null);
  async function signOut() {
    setPending(true);
    setError(null);
    try {
      await logout(client);
      await queries.cancelQueries();
      queries.clear();
      discard();
      // Clear the authenticated document, including private server-rendered state.
      window.location.assign(new URL("/admin/login", window.location.origin).href);
    } catch (error) {
      setError(error);
      setPending(false);
    }
  }
  return (
    <>
      <header className="admin-header">
        <a className="admin-brand" href="/admin/orders">
          <strong>cane</strong>
          <span>quản trị</span>
        </a>
        {!login ? <time className="admin-date">{date}</time> : null}
        <div className="admin-header-actions">
          <a
            className="admin-button admin-button--compact"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <AdminIcon name="external" />
            Xem cửa hàng
          </a>
          {!login && session ? (
            <AdminPopover
              className="admin-account"
              trigger={
                <>
                  <span className="admin-avatar">
                    {session.user.username.slice(0, 2).toUpperCase()}
                  </span>
                  <span>{session.user.role === "owner" ? "Chủ cửa hàng" : "Nhân viên"}</span>
                  <AdminIcon name="down" />
                </>
              }
            >
              <div className="admin-account-menu">
                <p>{session.user.username}</p>
                <small>
                  Phiên hết hạn lúc{" "}
                  {new Intl.DateTimeFormat("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Asia/Ho_Chi_Minh",
                  }).format(new Date(session.sessionExpiresAt))}
                </small>
                <button
                  className="admin-button"
                  type="button"
                  onClick={() => (hasUnsaved() ? setConfirmLogout(true) : void signOut())}
                  disabled={pending}
                >
                  {pending ? "Đang đăng xuất…" : "Đăng xuất"}
                </button>
              </div>
            </AdminPopover>
          ) : null}
          <AdminPopover
            className="admin-help"
            triggerClassName="admin-button admin-button--icon"
            label="Hướng dẫn nhanh"
            trigger={<AdminIcon name="help" />}
          >
            <h3>Hướng dẫn nhanh</h3>
            <p>
              {login
                ? "Cần hỗ trợ tài khoản? Liên hệ chủ cửa hàng."
                : pathname === "/admin/stock"
                  ? "Số còn bán được đã trừ hàng dành cho đơn. Chỉ chủ cửa hàng được sửa giá, trạng thái bán và điều chỉnh kho."
                  : pathname === "/admin/settings"
                    ? "Lưu riêng từng nhóm, kiểm hiệu lực từng khóa. Đơn cũ giữ snapshot lúc đặt."
                    : "Kiểm riêng tiến độ và tiền. Mở chi tiết hiện hành trước xác nhận; ghi tiền chỉ khi đã thực nhận hoặc thực hoàn bên ngoài."}
            </p>
          </AdminPopover>
        </div>
      </header>
      <AdminError error={error} />
      {confirmLogout ? (
        <AdminDialog
          title="Bỏ thay đổi và đăng xuất?"
          onClose={() => setConfirmLogout(false)}
          busy={pending}
        >
          <p>
            Thay đổi chưa lưu sẽ bị bỏ. Thao tác chưa rõ kết quả cần được kiểm tra lại sau khi đăng
            nhập.
          </p>
          <footer className="admin-dialog-footer">
            <button className="admin-button" onClick={() => setConfirmLogout(false)}>
              Quay lại
            </button>
            <button className="admin-button" disabled={pending} onClick={() => void signOut()}>
              Bỏ thay đổi và đăng xuất
            </button>
          </footer>
        </AdminDialog>
      ) : null}
    </>
  );
}
