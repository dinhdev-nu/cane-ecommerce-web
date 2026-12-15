"use client";
import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { checkoutCopy } from "../checkout-copy";
import { formatVnd } from "@/lib/money";
import { useCartCatalog } from "../../cart/cart-provider";
import type { ProductId } from "../../catalog/types";
import {
  checkoutMessage,
  checkoutField,
  checkoutItemMessage,
  orderErrorMessage,
} from "../messages";
import type { useCheckout } from "../hooks/use-checkout";
import { CheckoutRetryNotice } from "./checkout-retry-notice";
import styles from "./checkout-dialog.module.css";

export function CheckoutReview({
  checkout,
  editCart,
}: {
  checkout: ReturnType<typeof useCheckout>;
  editCart: () => void;
}) {
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const common = commerceCopy[locale];
  const catalog = useCartCatalog();
  const { form, update, quote, pending, sending, error, changed, quoteQuery, shop } = checkout;
  const orderMessage =
    error && !(changed && error.code === "QUOTE_CHANGED")
      ? orderErrorMessage(locale, error.code, Boolean(pending))
      : null;
  const fieldErrors = Object.entries(error?.fields ?? {});
  const total =
    quote?.totalVnd === null || quote?.totalVnd === undefined ? "—" : formatVnd(quote.totalVnd);

  function submitLabel() {
    if (sending) return copy.review.sending;
    if (checkout.retrySeconds > 0) return copy.review.wait(checkout.retrySeconds);
    if (pending) return copy.review.retry;
    return changed ? copy.review.confirmTotal(total) : copy.review.placeOrder(total);
  }

  return (
    <div className={styles.stack}>
      <nav className={styles.between} aria-label={copy.review.steps}>
        <button
          type="button"
          className={styles.textButton}
          disabled={Boolean(pending)}
          onClick={() => checkout.setStep("details")}
        >
          {copy.review.backToDetails}
        </button>
        <button
          type="button"
          className={styles.textButton}
          disabled={Boolean(pending)}
          onClick={editCart}
        >
          {copy.review.editCart}
        </button>
      </nav>
      <fieldset className={styles.choices} disabled={Boolean(pending)}>
        <legend className={styles.visuallyHidden}>{checkoutField(locale, "paymentMethod")}</legend>
        <button
          type="button"
          aria-pressed={form.paymentMethod === "cod"}
          disabled={!shop.data?.enabledPaymentMethods.includes("cod")}
          onClick={() => update("paymentMethod", "cod")}
        >
          {copy.review.cash}
        </button>
        <button
          type="button"
          aria-pressed={form.paymentMethod === "bank_transfer"}
          disabled={!shop.data?.enabledPaymentMethods.includes("bank_transfer")}
          onClick={() => update("paymentMethod", "bank_transfer")}
        >
          {copy.review.bankTransfer}
        </button>
      </fieldset>
      {pending ? (
        <p role="status" className={styles.notice}>
          {sending ? copy.review.sendingNotice : copy.review.pendingNotice}
        </p>
      ) : (
        <>
          {quoteQuery.pending && !changed ? <p role="status">{copy.review.loadingQuote}</p> : null}
          {quoteQuery.isError && !changed ? (
            <CheckoutRetryNotice
              message={copy.review.quoteUnavailable}
              retryLabel={copy.review.retryQuote}
              onRetry={() => void quoteQuery.refetch()}
            />
          ) : null}
          {quote ? (
            <>
              <ul className={styles.lines}>
                {quote.items.map((item) => (
                  <li key={item.sku}>
                    <div className={styles.between}>
                      <strong>
                        {catalog.get(item.sku as ProductId)?.name ?? item.name ?? item.sku}
                      </strong>
                      <span>{item.lineTotalVnd === null ? "—" : formatVnd(item.lineTotalVnd)}</span>
                    </div>
                    <small>
                      {item.quantity} ×{" "}
                      {item.unitPriceVnd === null
                        ? common.priceUnavailable
                        : formatVnd(item.unitPriceVnd)}
                    </small>
                    {quote.itemErrors
                      .filter((issue) => issue.sku === item.sku)
                      .map((issue) => (
                        <p role="alert" key={issue.code}>
                          {checkoutItemMessage(locale, issue)}
                        </p>
                      ))}
                  </li>
                ))}
              </ul>
              {Object.entries(quote.fieldErrors).map(([key, message]) => (
                <p role="alert" key={key}>
                  {checkoutMessage(locale, key === "shop" ? "SHOP_NOT_ACCEPTING" : message)}
                </p>
              ))}
              <dl className={styles.totals}>
                {[
                  [common.subtotal, quote.subtotalVnd],
                  [
                    form.fulfillmentMethod === "pickup" ? copy.pickupFee : copy.deliveryFee,
                    quote.shippingFeeVnd,
                  ],
                  [common.total, quote.totalVnd],
                ].map(([label, amount]) => (
                  <div key={String(label)}>
                    <dt>{label}</dt>
                    <dd>{amount === null ? "—" : formatVnd(amount as number)}</dd>
                  </div>
                ))}
              </dl>
              {form.fulfillmentMethod === "delivery" &&
              quote.freeShipRemainingVnd !== null &&
              quote.freeShipRemainingVnd > 0 ? (
                <p className={styles.supporting}>
                  {copy.review.freeDelivery(formatVnd(quote.freeShipRemainingVnd))}
                </p>
              ) : null}
              {changed ? (
                <p role="alert" className={styles.notice}>
                  {copy.review.totalChanged}
                </p>
              ) : null}
            </>
          ) : null}
          <p className={styles.supporting}>
            {form.paymentMethod === "cod"
              ? form.fulfillmentMethod === "pickup"
                ? copy.review.cashOnPickup
                : copy.review.cashOnDelivery
              : copy.review.bankInstructions}
          </p>
        </>
      )}
      {error && (orderMessage || fieldErrors.length || error.items.length || error.requestId) ? (
        <div role="alert">
          {orderMessage ? <p>{orderMessage}</p> : null}
          {fieldErrors.map(([key, message]) => (
            <p key={key}>
              {checkoutField(locale, key)}: {checkoutMessage(locale, message)}
            </p>
          ))}
          {error.items.map((item, index) => (
            <p key={`${item.sku}-${index}`}>
              {catalog.get(item.sku as ProductId)?.name ?? item.sku}:{" "}
              {checkoutItemMessage(locale, item)}
            </p>
          ))}
          {error.requestId ? (
            <small>
              {copy.review.supportReference} {error.requestId}
            </small>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        className={styles.primary}
        disabled={
          sending ||
          checkout.retrySeconds > 0 ||
          (!pending &&
            (!quote?.canSubmit || !checkout.validDetails || shop.isError || shop.isFetching))
        }
        onClick={() => void checkout.submit()}
      >
        {submitLabel()}
      </button>
    </div>
  );
}
