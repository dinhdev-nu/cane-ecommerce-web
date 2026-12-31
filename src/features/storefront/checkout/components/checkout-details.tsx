"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { localizedPath } from "@/lib/storefront-locale";
import { commerceCopy } from "../../commerce-copy";
import { Notice, PanelNote, WarningIcon } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import { checkoutCopy } from "../checkout-copy";
import { checkoutMessage } from "../messages";
import type { useCheckout } from "../hooks/use-checkout";
import styles from "./checkout-dialog.module.css";

export function CheckoutDetails({
  checkout,
  editCart,
  close,
}: {
  checkout: ReturnType<typeof useCheckout>;
  editCart: () => void;
  close: () => void;
}) {
  const locale = useLocale(),
    copy = checkoutCopy[locale],
    details = copy.details;
  const { form, update, shop, validDetails, detailsErrors, error, hasItems } = checkout;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const data = shop.isError ? undefined : shop.data;
  const pickup = Boolean(
    data?.storeName && data.address && data.openingHours && data.pickupGuidance,
  );
  const delivery = form.fulfillmentMethod === "delivery";
  const checking = checkout.step === "checking";
  const paused = data?.acceptingOrders === false;
  const unavailable = delivery && data?.deliveryEnabled === false;
  const canReview =
    !checking &&
    validDetails &&
    hasItems &&
    !paused &&
    !shop.isFetching &&
    !!data &&
    (delivery ? data.deliveryEnabled : pickup);
  const problem = !hasItems
    ? details.emptyCart
    : paused
      ? copy.paused
      : unavailable
        ? details.deliveryUnavailable
        : null;
  function message(key: string) {
    const server = error?.fields[key];
    return server ? checkoutMessage(locale, server) : touched[key] ? detailsErrors[key] : undefined;
  }
  function field(key: string, label: string, control: ReactNode) {
    const text = message(key);
    return (
      <div className={styles.control}>
        <div className={panel.field} data-invalid={text ? true : undefined}>
          <label onBlur={() => setTouched((prev) => ({ ...prev, [key]: true }))}>
            <span id={"checkout-label-" + key}>{label}</span>
            {control}
          </label>
          {key === "address.wardCode" && <PanelIcon name="chevron" size={20} />}
          {text && <WarningIcon />}
        </div>
        {text && (
          <small id={"error-" + key} role="alert">
            {text}
          </small>
        )}
      </div>
    );
  }
  function attrs(key: string) {
    const invalid = !!message(key);
    return {
      "aria-labelledby": "checkout-label-" + key,
      "aria-invalid": invalid,
      "aria-describedby": invalid ? "error-" + key : undefined,
    };
  }
  const privacy = (
    <a
      href={localizedPath("/privacy", locale)}
      target="_blank"
      rel="noopener"
      aria-describedby="checkout-privacy-target"
    >
      <span>{details.privacyLink}</span>
      <PanelIcon name="arrowUpRight" />
    </a>
  );
  return (
    <form
      className={styles.details}
      data-panel-flow=""
      onSubmit={(event) => {
        event.preventDefault();
        if (canReview) checkout.setStep("checking");
      }}
    >
      <fieldset className={panel.choices}>
        <legend className="sr-only">{details.fulfillmentMethod}</legend>
        <button
          type="button"
          aria-pressed={delivery}
          disabled={!data?.deliveryEnabled}
          onClick={() => update("fulfillmentMethod", "delivery")}
        >
          {commerceCopy[locale].delivery}
        </button>
        <button
          type="button"
          aria-pressed={!delivery}
          disabled={!pickup}
          onClick={() => update("fulfillmentMethod", "pickup")}
        >
          {copy.pickup}
        </button>
      </fieldset>
      {problem && (
        <div className={styles.problem}>
          <Notice inline>{problem}</Notice>
        </div>
      )}
      <div className={styles.fields} data-panel-flow="">
        <div className={styles.pair} data-panel-flow="">
          {field(
            "recipient.name",
            details.name,
            <input
              autoComplete="name"
              placeholder={copy.enterName}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
              {...attrs("recipient.name")}
            />,
          )}
          {field(
            "recipient.phone",
            details.phone,
            <input
              autoComplete="tel"
              type="tel"
              placeholder={copy.enterPhone}
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              required
              {...attrs("recipient.phone")}
            />,
          )}
        </div>
        {field(
          "recipient.email",
          details.email,
          <input
            autoComplete="email"
            type="email"
            placeholder={locale === "vi" ? "ten@example.com" : "name@example.com"}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
            {...attrs("recipient.email")}
          />,
        )}
        {delivery ? (
          <div key="delivery" className={styles.address} data-panel-flow="" data-panel-choice="">
            {field(
              "address.wardCode",
              details.ward,
              <select
                value={form.wardCode}
                onChange={(e) => update("wardCode", e.target.value)}
                required
                {...attrs("address.wardCode")}
              >
                <option value="">{details.selectWard}</option>
                {data?.deliveryZones.map((zone) => (
                  <option key={zone.wardCode} value={zone.wardCode}>
                    {zone.name}
                  </option>
                ))}
              </select>,
            )}
            {field(
              "address.line1",
              details.streetAddress,
              <input
                autoComplete="street-address"
                placeholder={copy.enterStreet}
                value={form.line1}
                onChange={(e) => update("line1", e.target.value)}
                required
                {...attrs("address.line1")}
              />,
            )}
          </div>
        ) : (
          <div key="pickup" className={styles.pickup} data-panel-choice="">
            <PanelIcon name="pin" size={20} />
            <div>
              <p>
                {details.pickupAt} {data?.storeName}
              </p>
              <strong>{data?.address}</strong>
              <p>{data?.pickupGuidance}</p>
              <div className={panel.row}>
                <span>
                  <PanelIcon name="clock" />
                  {copy.opening}
                </span>
                <span>{data?.openingHours}</span>
              </div>
            </div>
          </div>
        )}
        {field(
          "note",
          details.note,
          <textarea
            rows={1}
            placeholder={copy.enterNote}
            value={form.note}
            onChange={(e) => update("note", e.target.value)}
            {...attrs("note")}
          />,
        )}
      </div>
      {!problem && <PanelNote icon="clock">{details.outsideHours}</PanelNote>}
      <p className={styles.privacy}>
        {details.privacyIntro}{" "}
        {locale === "vi" ? (
          <>
            <br />
            {details.privacyOutro} {privacy}
          </>
        ) : (
          <>
            {privacy} {details.privacyOutro}
          </>
        )}
        <span id="checkout-privacy-target" hidden>
          {details.privacyNewTab}
        </span>
      </p>
      {!hasItems ? (
        <Link href={localizedPath("/products", locale)} onClick={close} className={panel.primary}>
          {copy.emptyAction}
        </Link>
      ) : paused ? (
        <button type="button" className={panel.primary} onClick={editCart}>
          {copy.backCart}
        </button>
      ) : (
        <button type="submit" className={panel.primary} disabled={!canReview} aria-live="polite">
          {checking ? details.checking : details.reviewOrder}
        </button>
      )}
    </form>
  );
}
