import { AdminHeader } from "@/components/admin/layout/admin-header";
import { LoginForm } from "@/features/admin/auth/components/login-form";
export const metadata = { title: "Đăng nhập" };
export default function LoginPage() {
  return (
    <>
      <AdminHeader login />
      <main id="admin-main">
        <LoginForm />
      </main>
    </>
  );
}
