"use client";
import { AdminTableRegion } from "@/components/admin/ui/table-region";

import type { ReactNode } from "react";
import type { SettingsValues, SettingsGroup } from "../types";
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="admin-section admin-stack">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
function TextField({
  label,
  value,
  onChange,
  required = true,
  multiline = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  multiline?: boolean;
  type?: string;
}) {
  return (
    <label className="admin-field">
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          maxLength={1000}
        />
      ) : (
        <input
          value={value}
          type={type}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          maxLength={1000}
        />
      )}
    </label>
  );
}
function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="admin-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      {label}
    </label>
  );
}
export function SettingsFields({
  group,
  values,
  setValues,
}: {
  group: SettingsGroup;
  values: SettingsValues;
  setValues: (values: SettingsValues) => void;
}) {
  function set<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues({ ...values, [key]: value });
  }
  const number = (
    label: string,
    key:
      | "shipping_fee_vnd"
      | "free_ship_threshold_vnd"
      | "low_stock_threshold"
      | "max_qty_per_sku"
      | "bank_hold_min"
      | "link_ttl_days"
      | "stale_alert_hours",
    min = 0,
  ) => (
    <label className="admin-field" key={key}>
      {label}
      <input
        type="number"
        min={min}
        step="1"
        max={Number.MAX_SAFE_INTEGER}
        value={values[key] ?? ""}
        required
        disabled={values[key] === null}
        onChange={(event) => set(key, event.target.value === "" ? NaN : Number(event.target.value))}
      />
    </label>
  );
  if (group === "store")
    return (
      <div className="admin-settings-grid">
        <Panel title="Thông tin cửa hàng">
          <Toggle
            label="Thiết lập thông tin cửa hàng"
            checked={!!values.store}
            onChange={(enabled) =>
              set(
                "store",
                enabled ? { name: "", address: "", openingHours: "", pickupGuidance: "" } : null,
              )
            }
          />
          {values.store ? (
            <>
              {(
                [
                  ["name", "Tên cửa hàng"],
                  ["address", "Địa chỉ"],
                  ["openingHours", "Giờ mở cửa"],
                  ["pickupGuidance", "Hướng dẫn đến lấy"],
                ] as const
              ).map(([key, label]) => (
                <TextField
                  key={key}
                  label={label}
                  value={values.store![key]}
                  multiline={key === "pickupGuidance"}
                  onChange={(value) => set("store", { ...values.store!, [key]: value })}
                />
              ))}
            </>
          ) : (
            <p className="admin-muted">Chưa cấu hình · chưa hỗ trợ đến lấy.</p>
          )}
        </Panel>
        <Panel title="Nhận đơn mới">
          <Toggle
            label="Nhận đơn mới"
            checked={values.accepting_orders}
            onChange={(value) => set("accepting_orders", value)}
          />
          <p className="admin-notice">
            Tắt chỉ dừng nhận mới. Đơn đang xử lý vẫn tiếp tục theo trạng thái hiện tại.
          </p>
        </Panel>
        <p className="admin-muted">
          Thông tin nơi lấy được chụp tại thời điểm đặt đơn; đơn cũ giữ snapshot.
        </p>
      </div>
    );
  if (group === "delivery")
    return (
      <div className="admin-settings-grid admin-delivery-settings">
        <Panel title="Phí giao hàng">
          <Toggle
            label="Thiết lập phí giao hàng"
            checked={values.shipping_fee_vnd !== null}
            onChange={(enabled) => set("shipping_fee_vnd", enabled ? 0 : null)}
          />
          {number("Phí cố định (đ)", "shipping_fee_vnd")}
          <p className="admin-muted">Chưa cấu hình: chưa nhận giao hàng. 0: giao miễn phí.</p>
          <Toggle
            label="Áp dụng miễn phí"
            checked={values.free_ship_threshold_vnd !== null}
            onChange={(enabled) => set("free_ship_threshold_vnd", enabled ? 0 : null)}
          />
          {number("Tiền hàng tối thiểu (đ)", "free_ship_threshold_vnd")}
          <p className="admin-notice">Đến lấy tại cửa hàng: phí 0 đ. Phí của đơn cũ giữ nguyên.</p>
        </Panel>
        <Panel title="Phường / xã được giao">
          <p className="admin-muted">
            Chọn đúng mã hành chính đã xác minh; chỉ giao ly tại vùng đánh dấu Giao ly.
          </p>
          <AdminTableRegion label="Phường / xã được giao">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên phường / xã</th>
                  <th>Giao ly</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {values.delivery_zones.map((zone, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        className="admin-control admin-control--compact"
                        aria-label={`Mã vùng ${index + 1}`}
                        value={zone.wardCode}
                        required
                        onChange={(event) =>
                          set(
                            "delivery_zones",
                            values.delivery_zones.map((item, i) =>
                              i === index ? { ...item, wardCode: event.target.value } : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        className="admin-control admin-control--compact"
                        aria-label={`Tên vùng ${index + 1}`}
                        value={zone.name}
                        required
                        onChange={(event) =>
                          set(
                            "delivery_zones",
                            values.delivery_zones.map((item, i) =>
                              i === index ? { ...item, name: event.target.value } : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td>
                      <input
                        className="admin-check-control"
                        aria-label={`Giao ly vùng ${index + 1}`}
                        type="checkbox"
                        checked={zone.allowNear}
                        onChange={(event) =>
                          set(
                            "delivery_zones",
                            values.delivery_zones.map((item, i) =>
                              i === index ? { ...item, allowNear: event.target.checked } : item,
                            ),
                          )
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-text-button"
                        onClick={() =>
                          set(
                            "delivery_zones",
                            values.delivery_zones.filter((_, i) => i !== index),
                          )
                        }
                      >
                        Xóa dòng
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminTableRegion>
          {values.delivery_zones.length === 0 ? (
            <p className="admin-empty">Chưa có phường / xã hỗ trợ.</p>
          ) : null}
          <button
            type="button"
            className="admin-button"
            onClick={() =>
              set("delivery_zones", [
                ...values.delivery_zones,
                { wardCode: "", name: "", allowNear: false },
              ])
            }
          >
            Thêm phường / xã
          </button>
        </Panel>
      </div>
    );
  if (group === "payment")
    return (
      <div className="admin-settings-grid">
        <Panel title="Phương thức thanh toán">
          {(
            [
              ["cod", "COD — thanh toán khi nhận hàng"],
              ["bank_transfer", "Chuyển khoản ngân hàng"],
            ] as const
          ).map(([key, label]) => (
            <Toggle
              key={key}
              label={label}
              checked={values.enabled_payment_methods.includes(key)}
              onChange={(enabled) =>
                set(
                  "enabled_payment_methods",
                  enabled
                    ? [...values.enabled_payment_methods, key]
                    : values.enabled_payment_methods.filter((value) => value !== key),
                )
              }
            />
          ))}
          <hr />
          <Toggle
            label="Thiết lập tài khoản ngân hàng"
            checked={!!values.bank_details}
            onChange={(enabled) =>
              set(
                "bank_details",
                enabled ? { bankCode: "", bankName: "", accountNo: "", accountName: "" } : null,
              )
            }
          />
          {values.bank_details ? (
            <div className="admin-field-grid">
              {(
                [
                  ["bankCode", "Mã ngân hàng"],
                  ["bankName", "Tên ngân hàng"],
                  ["accountNo", "Số tài khoản"],
                  ["accountName", "Chủ tài khoản"],
                ] as const
              ).map(([key, label]) => (
                <TextField
                  key={key}
                  label={label}
                  value={values.bank_details![key]}
                  onChange={(value) =>
                    set("bank_details", { ...values.bank_details!, [key]: value })
                  }
                />
              ))}
            </div>
          ) : null}
          <p className="admin-muted">
            Đơn mới chụp tài khoản; xác minh đơn cũ theo tài khoản của đơn.
          </p>
        </Panel>
        <Panel title="Xác nhận chuyển khoản">
          <Toggle
            label="Cho phép nhân viên xác nhận"
            checked={values.operator_can_confirm_bank}
            onChange={(value) => set("operator_can_confirm_bank", value)}
          />
          <p className="admin-muted">
            Có hiệu lực từ request kế tiếp. Không cấp quyền đối soát hay hoàn tiền.
          </p>
          <hr />
          <Toggle
            label="Tự động xác nhận ngân hàng"
            checked={values.bank_auto_confirm}
            disabled
            onChange={() => {}}
          />
          <p className="admin-muted">
            Chưa tích hợp/nghiệm thu nhánh tự động. Giữ chế độ thủ công.
          </p>
          <p className="admin-notice">Thủ công: quá mốc chỉ nhắc xử lý, không tự hủy đơn.</p>
        </Panel>
      </div>
    );
  if (group === "support")
    return (
      <div className="admin-settings-grid">
        <Panel title="Hỗ trợ khách hàng">
          <Toggle
            label="Thiết lập thông tin hỗ trợ"
            checked={!!values.support}
            onChange={(enabled) => set("support", enabled ? { phone: "", zaloUrl: null } : null)}
          />
          {values.support ? (
            <>
              <TextField
                label="Số điện thoại"
                type="tel"
                value={values.support.phone}
                onChange={(phone) => set("support", { ...values.support!, phone })}
              />
              <TextField
                label="Link Zalo HTTPS (tùy chọn)"
                type="url"
                required={false}
                value={values.support.zaloUrl ?? ""}
                onChange={(value) => set("support", { ...values.support!, zaloUrl: value || null })}
              />
            </>
          ) : null}
          <p className="admin-muted">Thông tin hiện hành dùng khi hiển thị / gửi theo hợp đồng.</p>
        </Panel>
        <Panel title="Thông báo cho chủ cửa hàng">
          <Toggle
            label="Thiết lập kênh nhận thông báo"
            checked={!!values.owner_notify}
            onChange={(enabled) =>
              set("owner_notify", enabled ? { email: null, telegramChatId: null } : null)
            }
          />
          {values.owner_notify ? (
            <>
              <TextField
                label="Email nhận báo"
                type="email"
                required={false}
                value={values.owner_notify.email ?? ""}
                onChange={(value) =>
                  set("owner_notify", { ...values.owner_notify!, email: value || null })
                }
              />
              <TextField
                label="Telegram chat ID"
                required={false}
                value={values.owner_notify.telegramChatId ?? ""}
                onChange={(value) =>
                  set("owner_notify", { ...values.owner_notify!, telegramChatId: value || null })
                }
              />
            </>
          ) : null}
          <p className="admin-muted">
            Ít nhất một kênh khi thiết lập. Thông báo đã xếp giữ nguyên người nhận. Không nhập bot
            token tại đây.
          </p>
        </Panel>
      </div>
    );
  return (
    <div className="admin-settings-grid">
      <Panel title="Giới hạn và thời hạn">
        {number("Sắp hết khi dưới (sản phẩm)", "low_stock_threshold")}
        {number("Tối đa mỗi mặt hàng / đơn", "max_qty_per_sku", 1)}
        {number("Mốc chờ chuyển khoản (phút)", "bank_hold_min", 1)}
        {number("Hạn mỗi link đơn hàng (ngày)", "link_ttl_days", 1)}
        {number("Nhắc đơn tồn đọng (giờ)", "stale_alert_hours", 1)}
      </Panel>
      <div className="admin-stack">
        <Panel title="Mốc chờ chuyển khoản">
          <p>Thủ công: quá mốc chỉ nhắc, không tự hủy / nhả tồn. Mốc giữ theo đơn đã đặt.</p>
        </Panel>
        <Panel title="Hiệu lực thay đổi">
          <p>Hạn link dùng khi tạo hoặc chủ động đổi link; gửi lại không gia hạn.</p>
          <p>Nhắc tồn đọng dùng ngưỡng hiện hành, kể cả đơn đang tồn.</p>
          <p>Ngưỡng sắp hết có hiệu lực hiện hành. Giới hạn số lượng áp cho quote / đơn mới.</p>
        </Panel>
      </div>
    </div>
  );
}
