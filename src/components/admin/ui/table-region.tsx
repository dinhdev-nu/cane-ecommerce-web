import type { ReactNode } from "react";

export function AdminTableRegion({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="admin-table-hint">Cuộn ngang để xem đầy đủ các cột.</p>
      <div className="admin-table-wrap" role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
