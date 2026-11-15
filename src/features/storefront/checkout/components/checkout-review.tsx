"use client";
import { formatVnd } from "@/lib/money";
import type { useCheckout } from "../hooks/use-checkout";
import styles from "./checkout-dialog.module.css";

export function CheckoutReview({
  checkout,
  editCart,
}: {
  checkout: ReturnType<typeof useCheckout>;
  editCart: () => void;
}) {
  const { form, update, quote, pending, sending, error, changed, quoteQuery, shop } = checkout;
  return (
    <div className={styles.stack}>
      <nav className={styles.between} aria-label="Checkout steps">
        <button
          type="button"
          className={styles.textButton}
          disabled={Boolean(pending)}
          onClick={() => checkout.setStep("details")}
        >
          ‹ Details
        </button>
        <button
          type="button"
          className={styles.textButton}
          disabled={Boolean(pending)}
          onClick={editCart}
        >
          Edit cart
        </button>
      </nav>
      <fieldset className={styles.choices} disabled={Boolean(pending)}>
        <legend className={styles.visuallyHidden}>Payment method</legend>
        <button
          type="button"
          aria-pressed={form.paymentMethod === "cod"}
          disabled={!shop.data?.enabledPaymentMethods.includes("cod")}
          onClick={() => update("paymentMethod", "cod")}
        >
          Cash (COD)
        </button>
        <button
          type="button"
          aria-pressed={form.paymentMethod === "bank_transfer"}
          disabled={!shop.data?.enabledPaymentMethods.includes("bank_transfer")}
          onClick={() => update("paymentMethod", "bank_transfer")}
        >
          Bank transfer
        </button>
      </fieldset>
      {pending ? (
        <p role="status" className={styles.notice}>
          {sending
            ? "Sending your order… Please keep this page open."
            : "The result is not confirmed yet. Keep this page open and retry the same request. Do not place a new order."}
        </p>
      ) : (
        <>
          {quoteQuery.pending && !changed ? (
            <p role="status">Checking items, delivery fee and total…</p>
          ) : null}
          {quoteQuery.isError && !changed ? (
            <div role="alert">
              <p>Could not check your order. Your cart and details are kept.</p>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => void quoteQuery.refetch()}
              >
                Retry quote
              </button>
            </div>
          ) : null}
          {quote ? (
            <>
              <ul className={styles.lines}>
                {quote.items.map((item) => (
                  <li key={item.sku}>
                    <div className={styles.between}>
                      <strong>{item.name ?? item.sku}</strong>
                      <span>{item.lineTotalVnd === null ? "—" : formatVnd(item.lineTotalVnd)}</span>
                    </div>
                    <small>
                      {item.quantity} ×{" "}
                      {item.unitPriceVnd === null
                        ? "Price unavailable"
                        : formatVnd(item.unitPriceVnd)}
                    </small>
                    {quote.itemErrors
                      .filter((issue) => issue.sku === item.sku)
                      .map((issue) => (
                        <p role="alert" key={issue.code}>
                          {issue.message}
                        </p>
                      ))}
                  </li>
                ))}
              </ul>
              {Object.entries(quote.fieldErrors).map(([key, message]) => (
                <p role="alert" key={key}>
                  {key === "shop" ? "CANE is not accepting new orders right now." : message}
                </p>
              ))}
              <dl className={styles.totals}>
                {[
                  ["Subtotal", quote.subtotalVnd],
                  [
                    form.fulfillmentMethod === "pickup" ? "Pickup fee" : "Delivery fee",
                    quote.shippingFeeVnd,
                  ],
                  ["TOTAL", quote.totalVnd],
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
                  Add {formatVnd(quote.freeShipRemainingVnd)} for free delivery.
                </p>
              ) : null}
              {changed ? (
                <p role="alert" className={styles.notice}>
                  The total has changed. Review the new amounts above and confirm before placing
                  your order.
                </p>
              ) : null}
            </>
          ) : null}
          <p className={styles.supporting}>
            {form.paymentMethod === "cod"
              ? form.fulfillmentMethod === "pickup"
                ? "Pay in cash when you collect your order."
                : "Pay in cash when your order arrives."
              : "Bank details are provided after your order is recorded. CANE will confirm your transfer."}
          </p>
        </>
      )}
      {error ? (
        <div role="alert">
          <p>
            {error.code === "QUOTE_CHANGED"
              ? "Please confirm the updated total."
              : error.code === "REQUEST_IN_PROGRESS"
                ? "Your original request is still processing."
                : pending
                  ? "We could not confirm the result. Retry with the original request below."
                  : "The order was not placed. Review the issues and try again."}
          </p>
          {Object.entries(error.fields).map(([key, message]) => (
            <p key={key}>
              {key}: {message}
            </p>
          ))}
          {error.items.map((item, index) => (
            <p key={`${item.sku}-${index}`}>
              {item.sku}: {item.message}
              {item.available !== undefined ? ` Available: ${item.available}.` : ""}
            </p>
          ))}
          {error.requestId ? <small>Support reference: {error.requestId}</small> : null}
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
        {sending
          ? "SENDING ORDER…"
          : checkout.retrySeconds > 0
            ? `WAIT ${checkout.retrySeconds}s`
            : pending
              ? "RETRY SAME REQUEST"
              : changed
                ? `CONFIRM NEW TOTAL & PLACE ORDER · ${quote?.totalVnd === null || quote?.totalVnd === undefined ? "—" : formatVnd(quote.totalVnd)}`
                : `PLACE ORDER · ${quote?.totalVnd === null || quote?.totalVnd === undefined ? "—" : formatVnd(quote.totalVnd)}`}
      </button>
    </div>
  );
}
