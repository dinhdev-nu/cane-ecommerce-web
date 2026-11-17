"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminIcon } from "@/components/admin/ui/icon";
import { AdminError } from "@/components/admin/ui/notice";
import type { AdminIconName } from "@/config/admin/icons";
import { readSettings } from "../api";
import { groups, type SettingsGroup, type SettingsValues } from "../types";
import { SettingsEditor } from "./settings-editor";
const icons: Record<SettingsGroup, AdminIconName> = {
  store: "settings-shop",
  delivery: "settings-delivery",
  payment: "settings-bank",
  support: "settings-support",
  thresholds: "settings-system",
};
export function SettingsScreen() {
  const { client, session } = useAdmin();
  const queries = useQueryClient();
  const [selected, setSelected] = useState<{ group: SettingsGroup; values: SettingsValues } | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const query = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: ({ signal }) => readSettings(client, signal),
    enabled: session?.user.role === "owner",
  });
  if (session?.user.role !== "owner")
    return (
      <section className="admin-empty">
        <h1>Chỉ chủ cửa hàng</h1>
        <p>Tài khoản hiện tại không có quyền mở Cài đặt.</p>
      </section>
    );
  async function open(group: SettingsGroup) {
    setLoading(true);
    setError(null);
    try {
      const result = await query.refetch({ throwOnError: true });
      if (result.data) setSelected({ group, values: result.data.values });
    } catch (failure) {
      setError(failure);
    } finally {
      setLoading(false);
    }
  }
  if (selected)
    return (
      <SettingsEditor
        key={selected.group}
        group={selected.group}
        initial={selected.values}
        onBack={() => setSelected(null)}
        onSaved={(values) => {
          queries.setQueryData(["admin", "settings"], {
            values,
            serverTime: query.data?.serverTime,
          });
          void queries.invalidateQueries({ queryKey: ["admin", "skus"] });
        }}
      />
    );
  return (
    <>
      <header className="admin-toolbar">
        <div>
          <h1>Cài đặt</h1>
          <p className="admin-muted">Thiết lập cửa hàng</p>
        </div>
      </header>
      {query.error || error ? <AdminError error={query.error ?? error} /> : null}
      <div className="admin-settings-menu">
        {Object.entries(groups).map(([key, group]) => (
          <button
            className="admin-settings-link"
            key={key}
            disabled={loading}
            onClick={() => void open(key as SettingsGroup)}
          >
            <AdminIcon name={icons[key as SettingsGroup]} />
            <span>
              <strong>{group.title}</strong>
              <small>{group.description}</small>
            </span>
            <AdminIcon name="chevron" />
          </button>
        ))}
      </div>
      <p className="admin-settings-note">
        Lưu từng nhóm. Đơn đã đặt giữ giá, phí, nơi lấy, tài khoản và mốc theo snapshot.
      </p>
    </>
  );
}
