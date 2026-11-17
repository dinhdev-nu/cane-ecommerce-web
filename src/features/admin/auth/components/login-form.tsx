"use client";
import { useState, type FormEvent } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { login } from "../api";
import { AdminApiError } from "@/services/http/admin/client";
import { AdminIcon } from "@/components/admin/ui/icon";
import { AdminError } from "@/components/admin/ui/notice";

export function LoginForm() {
  const { client, status, refreshSession } = useAdmin();
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false);
  const [pending, setPending] = useState(false),
    [error, setError] = useState<unknown>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !username.trim() || !password) return;
    setPending(true);
    setError(null);
    try {
      const session = await login(client, username.trim(), password);
      if (!session) throw new AdminApiError(401, "AUTH_REQUIRED");
      window.location.assign(new URL("/admin/orders", window.location.origin).href);
    } catch (error) {
      setError(error);
      setPending(false);
    } finally {
      setPassword("");
    }
  }
  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={(event) => void submit(event)}>
        <h1>Chào bạn</h1>
        <p className="admin-muted">Dành cho chủ cửa hàng và nhân viên.</p>
        {error instanceof AdminApiError && error.status === 401 ? (
          <p className="admin-notice admin-notice-error" role="alert">
            Tên đăng nhập hoặc mật khẩu chưa đúng.
          </p>
        ) : (
          <AdminError error={error} />
        )}
        <label className="admin-field">
          Tên đăng nhập
          <input
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            name="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            disabled={pending}
          />
        </label>
        <label className="admin-field">
          Mật khẩu
          <span className="admin-password">
            <input
              autoComplete="current-password"
              name="password"
              type={show ? "text" : "password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={pending}
            />
            <button
              type="button"
              className="admin-icon-button"
              aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              aria-pressed={show}
              onClick={() => setShow((value) => !value)}
            >
              <AdminIcon name="eye" />
            </button>
          </span>
        </label>
        <button
          type="submit"
          className="admin-button admin-primary"
          disabled={
            pending ||
            status === "checking" ||
            status === "unavailable" ||
            !username.trim() ||
            !password
          }
        >
          {pending ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
        {status === "unavailable" ? (
          <p role="alert">
            Chưa thể kết nối.{" "}
            <button
              type="button"
              className="admin-text-button"
              onClick={() => void refreshSession().catch(() => {})}
            >
              Kết nối lại
            </button>
          </p>
        ) : null}
      </form>
      <p className="admin-muted admin-login-help">Cần hỗ trợ tài khoản? Liên hệ chủ cửa hàng.</p>
    </div>
  );
}
