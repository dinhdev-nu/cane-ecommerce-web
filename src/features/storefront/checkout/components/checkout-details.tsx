"use client";
import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { checkoutCopy } from "../checkout-copy";
import { localizedPath } from "@/lib/storefront-locale";
import { useState, type ReactNode } from "react";
import { checkoutMessage } from "../messages";
import type { useCheckout } from "../hooks/use-checkout";
import styles from "./checkout-dialog.module.css";

export function CheckoutDetails({ checkout }: { checkout: ReturnType<typeof useCheckout> }) {
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const common = commerceCopy[locale];
  const { form, update, shop, validDetails, detailsErrors, error, hasItems } = checkout;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const data = shop.isError ? undefined : shop.data;
  const deliveryEnabled = data?.deliveryEnabled;
  const pickup = Boolean(
    data?.storeName && data.address && data.openingHours && data.pickupGuidance,
  );
  const field = (key: string, label: string, child: ReactNode) => {
    const serverError = error?.fields[key];
    const message = serverError
      ? checkoutMessage(locale, serverError)
      : touched[key]
        ? detailsErrors[key]
        : undefined;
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
        <legend className={styles.visuallyHidden}>{copy.details.fulfillmentMethod}</legend>
        <button
          type="button"
          aria-pressed={form.fulfillmentMethod === "delivery"}
          disabled={!deliveryEnabled}
          onClick={() => update("fulfillmentMethod", "delivery")}
        >
          {common.delivery}
        </button>
        <button
          type="button"
          aria-pressed={form.fulfillmentMethod === "pickup"}
          disabled={!pickup}
          onClick={() => update("fulfillmentMethod", "pickup")}
        >
          {copy.pickup}
        </button>
      </fieldset>
      <p className={styles.supporting} lang={locale}>
        {copy.details.privacyIntro}{" "}
        <a href={localizedPath("/privacy", locale)} target="_blank" rel="noopener">
          {copy.details.privacyLink}
        </a>{" "}
        {copy.details.privacyOutro}
      </p>
      <div className={styles.columns}>
        {field(
          "recipient.name",
          copy.details.name,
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
          copy.details.phone,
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
        copy.details.email,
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
            <p role="status">{copy.details.deliveryUnavailable}</p>
          ) : null}
          {field(
            "address.wardCode",
            copy.details.ward,
            <select
              value={form.wardCode}
              onChange={(e) => update("wardCode", e.target.value)}
              required
              {...invalid("address.wardCode")}
            >
              <option value="">{copy.details.selectWard}</option>
              {data?.deliveryZones.map((zone) => (
                <option key={zone.wardCode} value={zone.wardCode}>
                  {zone.name}
                </option>
              ))}
            </select>,
          )}
          {field(
            "address.line1",
            copy.details.streetAddress,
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
          <strong>
            {copy.details.pickupAt} {data?.storeName}
          </strong>
          <p>{data?.address}</p>
          <p>{data?.openingHours}</p>
          <p>{data?.pickupGuidance}</p>
        </div>
      )}
      {field(
        "note",
        copy.details.note,
        <textarea
          rows={2}
          value={form.note}
          onChange={(e) => update("note", e.target.value)}
          {...invalid("note")}
        />,
      )}
      <p className={styles.supporting}>{copy.details.outsideHours}</p>
      {!hasItems ? <p role="status">{copy.details.emptyCart}</p> : null}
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
        {copy.details.reviewOrder}
      </button>
    </form>
  );
}
