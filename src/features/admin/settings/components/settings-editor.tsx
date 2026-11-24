"use client";
import { useState } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminDialog } from "@/components/admin/ui/dialog";
import { AdminError } from "@/components/admin/ui/notice";
import { AdminApiError } from "@/services/http/admin/client";
import { readSettings, saveSettings } from "../api";
import { changedSettings, groups, type SettingsValues, type SettingsGroup } from "../types";
import { SettingsFields } from "./settings-fields";
import { useAdminNavigationLock } from "@/providers/admin/navigation-provider";
export function SettingsEditor({
  initial,
  group,
  onBack,
  onSaved,
}: {
  initial: SettingsValues;
  group: SettingsGroup;
  onBack: () => void;
  onSaved: (values: SettingsValues) => void;
}) {
  const { client } = useAdmin();
  const [baseline, setBaseline] = useState(initial);
  const [values, setValues] = useState(initial);
  const [pending, setPending] = useState(false);
  const [unknown, setUnknown] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [discard, setDiscard] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comparison, setComparison] = useState<{
    requested: SettingsValues;
    current: SettingsValues;
    matches: boolean;
  } | null>(null);
  const changes = changedSettings(baseline, values, group),
    dirty = Object.keys(changes).length > 0;
  useAdminNavigationLock(dirty || pending || unknown);
  async function reload() {
    setPending(true);
    setError(null);
    try {
      const result = await readSettings(client);
      setComparison({
        requested: values,
        current: result.values,
        matches: Object.keys(changedSettings(values, result.values, group)).length === 0,
      });
      setValues(result.values);
      setBaseline(result.values);
      setUnknown(false);
      onSaved(result.values);
    } catch (failure) {
      setError(failure);
    } finally {
      setPending(false);
    }
  }
  async function save() {
    if (pending || unknown || !dirty) return;
    setPending(true);
    setError(null);
    setSaved(false);
    try {
      await saveSettings(client, changes);
      const result = await readSettings(client);
      setBaseline(result.values);
      setValues(result.values);
      onSaved(result.values);
      setSaved(true);
    } catch (failure) {
      setError(failure);
      if (failure instanceof AdminApiError && ["RESULT_UNKNOWN", "NETWORK"].includes(failure.code))
        setUnknown(true);
    } finally {
      setPending(false);
    }
  }
  const unavailable =
    (group === "store" && (!values.store || !values.accepting_orders)) ||
    (group === "delivery" &&
      (values.shipping_fee_vnd === null || values.delivery_zones.length === 0)) ||
    (group === "payment" &&
      (values.enabled_payment_methods.length === 0 ||
        (!values.bank_details && values.enabled_payment_methods.includes("bank_transfer"))));
  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
        className="admin-stack"
      >
        <header className="admin-toolbar admin-settings-editor-header">
          <div className="admin-actions">
            <button
              type="button"
              className="admin-button"
              disabled={pending || unknown}
              onClick={() => (dirty ? setDiscard(true) : onBack())}
            >
              ‹ Cài đặt
            </button>
            <h1>{groups[group].title}</h1>
          </div>
          <button
            className="admin-button admin-button--primary"
            disabled={!dirty || pending || unknown}
          >
            {pending ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </header>
        {error ? <AdminError error={error} /> : null}
        {unknown ? (
          <div className="admin-notice admin-stack">
            <p>
              Kết quả lưu chưa rõ. Đọc lại và đối chiếu nhóm vừa sửa trước khi lưu tiếp. Không tự
              gửi lại cấu hình cũ.
            </p>
            <button
              type="button"
              className="admin-button"
              disabled={pending}
              onClick={() => void reload()}
            >
              Đọc lại và so sánh cấu hình hiện tại
            </button>
            <p className="admin-muted">Các khóa vừa sửa: {Object.keys(changes).join(", ")}</p>
          </div>
        ) : null}
        {comparison ? (
          <section className="admin-notice admin-stack">
            <p role="status">
              {comparison.matches
                ? "Các giá trị của nhóm đọc lại khớp bản vừa yêu cầu. Đây là hiện trạng, không phải biên nhận xác nhận lần ghi trước."
                : "Nhóm đọc lại có giá trị khác bản vừa yêu cầu. Form hiện tại dùng dữ liệu mới; kiểm tra trước khi sửa tiếp."}
            </p>
            <details>
              <summary>Xem bản đã yêu cầu và bản hiện tại</summary>
              <h3>Bản vừa yêu cầu</h3>
              <fieldset className="admin-form-fields" disabled>
                <SettingsFields group={group} values={comparison.requested} setValues={() => {}} />
              </fieldset>
              <h3>Hiện tại sau khi đọc lại</h3>
              <fieldset className="admin-form-fields" disabled>
                <SettingsFields group={group} values={comparison.current} setValues={() => {}} />
              </fieldset>
            </details>
          </section>
        ) : null}
        {saved ? (
          <p role="status" className="admin-notice">
            Đã lưu và đọc lại cấu hình. Hiệu lực từng khóa được ghi dưới đây.
          </p>
        ) : null}
        {unavailable ? (
          <p className="admin-notice">
            Cấu hình đang sửa có thể dừng nhận đơn mới hoặc làm cách nhận / thanh toán chưa sử dụng
            được. Đơn cũ tiếp tục theo snapshot.
          </p>
        ) : null}
        <fieldset className="admin-form-fields" disabled={pending || unknown}>
          <SettingsFields
            group={group}
            values={values}
            setValues={(value) => {
              setValues(value);
              setSaved(false);
            }}
          />
        </fieldset>
      </form>
      {discard ? (
        <AdminDialog title="Bỏ thay đổi chưa lưu?" onClose={() => setDiscard(false)}>
          <p>Các thay đổi trong nhóm này chưa được lưu.</p>
          <footer className="admin-dialog-footer">
            <button className="admin-button" onClick={() => setDiscard(false)}>
              Quay lại lưu
            </button>
            <button className="admin-button" onClick={onBack}>
              Bỏ thay đổi
            </button>
          </footer>
        </AdminDialog>
      ) : null}
    </>
  );
}
