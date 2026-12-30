"use client";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { useCartCatalog } from "../../cart/cart-provider";
import type { ItemError } from "../types";
import type { ProductId } from "../../catalog/types";
import { commerceCopy, displayAmount } from "../../commerce-copy";
import { Notice, PanelNote } from "../../commerce/panel";
import { SummaryItem, Totals } from "../../commerce/order-summary";
import panel from "../../commerce/panel.module.css";
import { checkoutCopy } from "../checkout-copy";
import {
  checkoutMessage,
  checkoutField,
  checkoutItemMessage,
  orderErrorMessage,
} from "../messages";
import type { useCheckout } from "../hooks/use-checkout";
import styles from "./checkout-review.module.css";

type Checkout = ReturnType<typeof useCheckout>;
function OrderFeedback({ checkout }: { checkout: Checkout }) {
  const locale = useLocale(),
    catalog = useCartCatalog();
  const { error, pending, sending, changed } = checkout;
  const copy = checkoutCopy[locale];
  const message =
    error?.quote && !pending
      ? changed
        ? null
        : copy.review.cartChanged
      : error && orderErrorMessage(locale, error.code, !!pending);
  return (
    <>
      {sending ? (
        <span className="sr-only" role="status">
          {copy.review.sendingNotice}
        </span>
      ) : pending ? (
        <Notice title={copy.retryHelp}>
          {error?.code === "SERVICE_UNAVAILABLE" ? copy.interruption : message}{" "}
          {copy.review.pendingNotice}
        </Notice>
      ) : (
        message && <Notice role="alert">{message}</Notice>
      )}
      {error &&
        Object.entries(error.fields).map(([key, msg]) => (
          <Notice key={key} role="alert" inline>
            {checkoutField(locale, key)}: {checkoutMessage(locale, msg)}
          </Notice>
        ))}
      {error?.items.map((item, index) => (
        <Notice key={index} role="alert" inline>
          {catalog.get(item.sku as ProductId)?.name ?? item.sku}:{" "}
          {checkoutItemMessage(locale, item)}
        </Notice>
      ))}
      {error?.requestId && (
        <p className={styles.reference}>
          {copy.review.supportReference} <strong>{error.requestId}</strong>
        </p>
      )}
    </>
  );
}

function ChangedPrice({ checkout }: { checkout: Checkout }) {
  const { previousQuote: previous } = checkout;
  const locale = useLocale(),
    catalog = useCartCatalog(),
    copy = checkoutCopy[locale];
  if (!previous) return null;
  const differences = previous.quote.items.flatMap((line) => {
    const before = previous.previousItems.find((p) => p.sku === line.sku)?.unitPriceVnd;
    if (before == null || line.unitPriceVnd == null || line.unitPriceVnd === before) return [];
    return [
      {
        name: catalog.get(line.sku as ProductId)?.name ?? line.name,
        raised: line.unitPriceVnd > before,
      },
    ];
  });
  const change = differences.length === 1 ? differences[0] : undefined;
  const name = change?.name;
  const base = name?.split(" · ")[0];
  const hasVariants =
    base &&
    previous.quote.items.filter(
      (item) => (catalog.get(item.sku as ProductId)?.name ?? item.name)?.split(" · ")[0] === base,
    ).length > 1;
  const description =
    change && name
      ? copy.priceChanged(hasVariants ? name : (base ?? name), change.raised)
      : copy.editPrice;
  return (
    <Notice role="alert" inline>
      {description} {copy.oldTotal} {displayAmount(previous.previousTotal, locale)}.
    </Notice>
  );
}

function LineFeedback({
  issues,
  quantity,
  unitLabel,
  editCart,
  editAddress,
}: {
  issues: ItemError[];
  quantity: number;
  unitLabel?: string;
  editCart: () => void;
  editAddress: () => void;
}) {
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const address = issues.some(({ code }) => code === "OUTSIDE_NEAR_AREA");
  const stock = issues.every(({ code }) => code === "INSUFFICIENT_STOCK");
  return (
    <div className={panel.row}>
      <div>
        {issues.map((issue, i) => (
          <Notice role="alert" key={i} inline>
            {checkoutItemMessage(locale, issue, { quantity, unitLabel })}
          </Notice>
        ))}
      </div>
      <button className={panel.link} type="button" onClick={address ? editAddress : editCart}>
        {address ? copy.editAddress : stock ? copy.editQuantity : copy.review.editCart}
      </button>
    </div>
  );
}

export function CheckoutReview({
  checkout,
  editCart,
}: {
  checkout: Checkout;
  editCart: () => void;
}) {
  const locale = useLocale(),
    copy = checkoutCopy[locale],
    common = commerceCopy[locale],
    review = copy.review;
  const catalog = useCartCatalog();
  const {
    form,
    update,
    displayQuote: quote,
    pending,
    sending,
    changed,
    quoteQuery,
    shop,
    retrySeconds,
  } = checkout;
  const retry = pending && !sending;
  const checking = !pending && !checkout.quote && (quoteQuery.pending || shop.isFetching);
  const pickup = form.fulfillmentMethod === "pickup";
  const ward = shop.data?.deliveryZones.find((z) => z.wardCode === form.wardCode);
  const address = pickup ? shop.data?.address : [form.line1, ward?.name].filter(Boolean).join(", ");
  const errors = Object.entries(quote?.fieldErrors ?? {});
  const addressIssues = errors.filter(([key]) => key === "address" || key.startsWith("address."));
  const fixAddress = addressIssues.length > 0 && !pickup && !quote?.canSubmit;
  const back = () => checkout.setStep("details");
  const edit = (
    <button className={panel.link} type="button" disabled={sending} onClick={editCart}>
      {review.editCart}
    </button>
  );
  const failed = quoteQuery.isError && !changed && !checking && !pending;
  const total = quote?.totalVnd;
  const locked =
    sending ||
    retrySeconds > 0 ||
    (!pending &&
      (!checkout.quote?.canSubmit || !checkout.validDetails || shop.isError || shop.isFetching));
  function submitLabel() {
    if (sending) return review.sending;
    if (checking && quote) return copy.details.checking;
    if (retrySeconds > 0) return review.wait(retrySeconds);
    if (pending) return review.retry;
    return changed ? copy.confirm : copy.place;
  }
  return (
    <div className={retry ? styles.pending : styles.review} data-panel-flow="">
      {!retry && (
        <>
          <div className={styles.receiver}>
            <div>
              <strong>{pickup ? copy.pickup : common.delivery}</strong>
              <p>
                {form.name} · {form.phone}
              </p>
              <span>{address}</span>
            </div>
            <button type="button" className={panel.link} disabled={sending} onClick={back}>
              <PanelIcon name="edit" />
              {review.backToDetails}
            </button>
          </div>
          {addressIssues.map(([key, msg]) => (
            <Notice key={key} role="alert" inline>
              {checkoutMessage(locale, msg)}
            </Notice>
          ))}
          <fieldset className={panel.choices} disabled={sending}>
            <legend className="sr-only">{checkoutField(locale, "paymentMethod")}</legend>
            {(["cod", "bank_transfer"] as const).map((method) => (
              <button
                key={method}
                type="button"
                aria-pressed={form.paymentMethod === method}
                disabled={!shop.data?.enabledPaymentMethods.includes(method)}
                onClick={() => update("paymentMethod", method)}
              >
                {method === "cod" ? review.cash : review.bankTransfer}
              </button>
            ))}
          </fieldset>
          {failed ? (
            <div className={styles.failed}>
              <Notice role="alert" title={copy.quoteError}>
                {review.quoteUnavailable}
              </Notice>
              <div className={panel.row}>
                {edit}
                <button
                  type="button"
                  className={panel.primary}
                  onClick={() => void quoteQuery.refetch()}
                >
                  <PanelIcon name="refresh" />
                  {review.retryQuote}
                </button>
              </div>
            </div>
          ) : (
            <>
              <PanelNote key={form.paymentMethod} className={styles.help} role="status">
                {form.paymentMethod === "cod"
                  ? pickup
                    ? review.cashOnPickup
                    : review.cashOnDelivery
                  : review.bankInstructions}
              </PanelNote>
              {errors
                .filter((pair) => !addressIssues.includes(pair))
                .map(([key, msg]) => (
                  <Notice inline role="alert" key={key}>
                    {checkoutMessage(locale, key === "shop" ? "SHOP_NOT_ACCEPTING" : msg)}
                  </Notice>
                ))}
              <div className={styles.products}>
                <div className={panel.row}>
                  <h3>
                    {copy.products}
                    {quote &&
                      " (" + quote.items.reduce((sum, item) => sum + item.quantity, 0) + ")"}
                  </h3>
                  {edit}
                </div>
                {checking && !quote && (
                  <PanelNote role="status" icon="clock">
                    {review.loadingQuote}
                  </PanelNote>
                )}
                {quote && (
                  <ul>
                    {quote.items.map((item) => {
                      const product = catalog.get(item.sku as ProductId);
                      const issues = quote.itemErrors.filter((e) => e.sku === item.sku);
                      return (
                        <SummaryItem
                          key={item.sku}
                          item={item}
                          image={product?.image}
                          name={product?.name ?? item.name ?? item.sku}
                          unit={product?.unitLabel}
                        >
                          {issues.length > 0 && (
                            <LineFeedback
                              issues={issues}
                              quantity={item.quantity}
                              unitLabel={product?.unitLabel}
                              editCart={editCart}
                              editAddress={back}
                            />
                          )}
                        </SummaryItem>
                      );
                    })}
                  </ul>
                )}
              </div>
              {quote && (
                <>
                  <Totals amounts={quote} fee={pickup ? copy.pickupFee : copy.deliveryFee} />
                  {!pickup &&
                    !changed &&
                    quote.canSubmit &&
                    quote.freeShipRemainingVnd !== null &&
                    quote.freeShipRemainingVnd > 0 && (
                      <PanelNote icon="truck" className={styles.shipping}>
                        {review.freeDelivery(displayAmount(quote.freeShipRemainingVnd, locale))}
                      </PanelNote>
                    )}
                  {changed && <ChangedPrice checkout={checkout} />}
                </>
              )}
            </>
          )}
        </>
      )}
      <OrderFeedback checkout={checkout} />
      {fixAddress && !pending ? (
        <button type="button" className={panel.primary} onClick={back}>
          {copy.editAddress.toUpperCase()}
        </button>
      ) : (
        <button
          type="button"
          className={panel.primary}
          disabled={locked}
          aria-live="polite"
          onClick={() => void checkout.submit()}
        >
          {pending && !sending && <PanelIcon name="refresh" size={20} />}
          {submitLabel()}
          {!pending && !locked && total != null && (
            <>
              <span>·</span>
              <strong>{displayAmount(total, locale)}</strong>
            </>
          )}
        </button>
      )}
    </div>
  );
}
