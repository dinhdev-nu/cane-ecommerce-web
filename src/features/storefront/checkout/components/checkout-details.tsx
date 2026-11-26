"use client";
import { useState, type ReactNode } from "react";
import type { useCheckout } from "../hooks/use-checkout";
import styles from "./checkout-dialog.module.css";

export function CheckoutDetails({ checkout }: { checkout: ReturnType<typeof useCheckout> }) {
  const { form, update, shop, validDetails, detailsErrors, error, hasItems } = checkout;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const data = shop.isError ? undefined : shop.data;
  const deliveryEnabled = data?.deliveryEnabled;
  const pickup = Boolean(
    data?.storeName && data.address && data.openingHours && data.pickupGuidance,
  );
  const field = (key: string, label: string, child: ReactNode) => {
    const message = error?.fields[key] ?? (touched[key] ? detailsErrors[key] : undefined);
    return (
      <label
        className={styles.field}
        onBlur={() => setTouched((previous) => ({ ...previous, [key]: true }))}
      >
        <span id={`checkout-label-${key}`}>{label}</span>
        {child}
        {message ? (
          <small id={`error-${key}`} role="alert">
            {message}
          </small>
        ) : null}
      </label>
    );
  };
  const invalid = (key: string) => ({
    "aria-labelledby": `checkout-label-${key}`,
    "aria-invalid": Boolean((touched[key] && detailsErrors[key]) || error?.fields[key]),
    "aria-describedby":
      (touched[key] && detailsErrors[key]) || error?.fields[key] ? `error-${key}` : undefined,
  });
  return (
    <form
      className={styles.stack}
      onSubmit={(event) => {
        event.preventDefault();
        if (validDetails) checkout.setStep("review");
      }}
    >
      <fieldset className={styles.choices}>
        <legend className={styles.visuallyHidden}>Receive your order</legend>
        <button
          type="button"
          aria-pressed={form.fulfillmentMethod === "delivery"}
          disabled={!deliveryEnabled}
          onClick={() => update("fulfillmentMethod", "delivery")}
        >
          Delivery
        </button>
        <button
          type="button"
          aria-pressed={form.fulfillmentMethod === "pickup"}
          disabled={!pickup}
          onClick={() => update("fulfillmentMethod", "pickup")}
        >
          Pick up
        </button>
      </fieldset>
      <p className={styles.supporting} lang="vi">
        CANE dùng thông tin anh/chị cung cấp để xử lý đơn, giao hoặc hẹn lấy hàng và gửi cập nhật.
        Xem{" "}
        <a href="/privacy" target="_blank" rel="noopener">
          chính sách dữ liệu cá nhân (mở tab mới)
        </a>{" "}
        để biết thời hạn lưu và cách yêu cầu chỉnh sửa hoặc xóa.
      </p>
      <div className={styles.columns}>
        {field(
          "recipient.name",
          "FULL NAME",
          <input
            autoComplete="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            {...invalid("recipient.name")}
          />,
        )}
        {field(
          "recipient.phone",
          "PHONE NUMBER",
          <input
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            required
            {...invalid("recipient.phone")}
          />,
        )}
      </div>
      {field(
        "recipient.email",
        "EMAIL FOR ORDER UPDATES",
        <input
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          required
          {...invalid("recipient.email")}
        />,
      )}
      {form.fulfillmentMethod === "delivery" ? (
        <>
          {deliveryEnabled === false ? (
            <p role="status">Delivery is currently unavailable. Choose pickup when available.</p>
          ) : null}
          {field(
            "address.wardCode",
            "WARD",
            <select
              value={form.wardCode}
              onChange={(e) => update("wardCode", e.target.value)}
              required
              {...invalid("address.wardCode")}
            >
              <option value="">Select ward</option>
              {data?.deliveryZones.map((zone) => (
                <option key={zone.wardCode} value={zone.wardCode}>
                  {zone.name}
                </option>
              ))}
            </select>,
          )}
          {field(
            "address.line1",
            "STREET AND HOUSE NUMBER",
            <input
              autoComplete="street-address"
              value={form.line1}
              onChange={(e) => update("line1", e.target.value)}
              required
              {...invalid("address.line1")}
            />,
          )}
        </>
      ) : (
        <div className={styles.notice}>
          <strong>PICK UP AT {data?.storeName}</strong>
          <p>{data?.address}</p>
          <p>{data?.openingHours}</p>
          <p>{data?.pickupGuidance}</p>
        </div>
      )}
      {field(
        "note",
        "NOTE (OPTIONAL)",
        <textarea
          rows={2}
          value={form.note}
          onChange={(e) => update("note", e.target.value)}
          {...invalid("note")}
        />,
      )}
      <p className={styles.supporting}>
        Orders placed outside opening hours are processed when the store opens.
      </p>
      {!hasItems ? <p role="status">Your cart is empty. Add items before checkout.</p> : null}
      <button
        className={styles.primary}
        type="submit"
        disabled={
          !validDetails ||
          !hasItems ||
          !data ||
          shop.isFetching ||
          (form.fulfillmentMethod === "delivery" ? !deliveryEnabled : !pickup)
        }
      >
        REVIEW ORDER
      </button>
    </form>
  );
}
