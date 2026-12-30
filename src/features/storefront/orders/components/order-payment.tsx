import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { BankCard } from "../../commerce/bank-card";
import { isAwaitingTransfer } from "../../commerce/bank-transfer";
import { Totals } from "../../commerce/order-summary";
import { Notice, PanelNote } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import { commerceCopy } from "../../commerce-copy";
import { formatOrderTime } from "../order-labels";
import { orderCopy } from "../order-copy";
import type { GuestOrder } from "../types";
import styles from "./order-detail.module.css";

export function OrderPayment({ data }: { data: GuestOrder }) {
  const locale = useLocale(),
    copy = orderCopy[locale].payment,
    common = commerceCopy[locale];
  const { bankInstructions: bank, order } = data;
  if (!isAwaitingTransfer(order)) return <PanelNote>{copy.status}</PanelNote>;
  const dates = [
    [copy.reminder, order.paymentReminderAt],
    [copy.deadline, order.expiresAt],
  ] as const;
  return (
    <>
      {bank ? (
        <BankCard bank={bank} />
      ) : (
        <>
          <Totals
            compact
            amounts={order.totals}
            fee={orderCopy[locale].details.fee[order.fulfillmentMethod]}
          />
          <Notice title={common.noBank}>{common.bankContact}</Notice>
        </>
      )}
      {(bank || order.paymentReminderAt || order.expiresAt) && (
        <div className={panel.note}>
          <PanelIcon name="clock" />
          <div>
            {dates.map(
              ([label, date]) =>
                date && (
                  <p key={label}>
                    {label}{" "}
                    <time className={styles.deadline} dateTime={date}>
                      {formatOrderTime(date, locale)}
                    </time>
                    .
                  </p>
                ),
            )}
            {bank &&
              (order.bankConfirmationMode === "manual"
                ? copy.manualConfirmation
                : copy.awaitingConfirmation)}
          </div>
        </div>
      )}
    </>
  );
}
