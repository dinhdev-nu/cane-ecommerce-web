import { Suspense } from "react";
import { requireAdminSession } from "@/features/admin/auth/server";
import { AdminShell } from "@/components/admin/layout/admin-shell";

async function Protected({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  return <AdminShell>{children}</AdminShell>;
}
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="admin-empty" role="status">
          Đang kiểm tra phiên…
        </p>
      }
    >
      <Protected>{children}</Protected>
    </Suspense>
  );
}
