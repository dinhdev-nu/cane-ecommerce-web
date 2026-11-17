"use client";
export default function AdminRouteError({ reset }: { reset: () => void }) {
  return (
    <main className="admin-empty">
      <h1>Chưa tải được trang quản trị</h1>
      <p>Kiểm tra kết nối rồi thử lại. Thao tác sẽ không tự gửi lại.</p>
      <button className="admin-button" type="button" onClick={reset}>
        Thử lại
      </button>
      <a className="admin-button" href="/admin/login">
        Đăng nhập
      </a>
    </main>
  );
}
