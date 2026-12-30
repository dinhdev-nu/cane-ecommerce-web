import { useRef, useState } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { commerceCopy, displayAmount } from "../commerce-copy";
import type { OrderResult } from "../checkout/types";
import { Notice } from "./panel";
import panel from "./panel.module.css";
import styles from "./bank-card.module.css";

type CopyField = {
  label: string;
  value: string;
  action: string;
  account?: boolean;
};

type CopyResult = "done" | "error";

export function CopyFields({ fields }: { fields: CopyField[] }) {
  const latest = useRef(0);
  const [feedback, setFeedback] = useState<{ value: string; result: CopyResult } | null>(null);
  async function copy(value: string) {
    const attempt = ++latest.current;
    setFeedback(null);
    let result: CopyResult;
    try {
      await navigator.clipboard.writeText(value);
      result = "done";
    } catch {
      result = "error";
    }
    // A delayed result must not replace feedback for the last button pressed.
    if (attempt === latest.current) setFeedback({ value, result });
  }

  return fields.map((field) => (
    <CopyRow
      key={field.action}
      field={field}
      result={feedback?.value === field.value ? feedback.result : null}
      onCopy={copy}
    />
  ));
}

function CopyRow({
  field: { label, value, action, account },
  result,
  onCopy,
}: {
  field: CopyField;
  result: CopyResult | null;
  onCopy: (value: string) => Promise<void>;
}) {
  const copy = commerceCopy[useLocale()];
  return (
    <div className={styles.copy} data-panel-copy="">
      <div className={styles.row}>
        <div>
          <p>{label}</p>
          <strong>
            {account && /^\d{10}$/.test(value) ? (
              <>
                {value.slice(0, 4)}
                <span className={styles.digits}>{value.slice(4, 7)}</span>
                {value.slice(7)}
              </>
            ) : (
              value
            )}
          </strong>
        </div>
        <button
          className={panel.button}
          aria-label={action}
          type="button"
          onClick={() => void onCopy(value)}
        >
          <PanelIcon name="copy" />
          {copy.copy}
        </button>
      </div>
      {result === "done" && (
        <p role="status" className={styles.done}>
          <PanelIcon name="check" />
          {copy.copied}
        </p>
      )}
      {result === "error" && (
        <Notice inline>
          <span className={styles.desktop}>{account ? copy.accountFail : copy.contentFail}</span>
          <span className={styles.touch}>{account ? copy.accountTouch : copy.contentTouch}</span>
        </Notice>
      )}
    </div>
  );
}
export function BankCard({
  bank,
  reference = false,
}: {
  bank: NonNullable<OrderResult["bankInstructions"]>;
  reference?: boolean;
}) {
  const locale = useLocale();
  const copy = commerceCopy[locale];
  return (
    <div className={panel.card + " " + styles.bank} data-panel-flow="bank">
      <div className={styles.owner}>
        <div>
          {copy.bank}
          <strong>{bank.bankName}</strong>
        </div>
        <div>
          {copy.accountName}
          <strong>{bank.accountName}</strong>
        </div>
      </div>
      <CopyFields
        fields={[
          {
            label: copy.accountNumber,
            value: bank.accountNo,
            account: true,
            action: copy.copyAccountNumber,
          },
          {
            label: reference ? copy.reference : copy.transferContent,
            value: bank.transferContent,
            action: copy.copyTransferContent,
          },
        ]}
      />
      <p className={styles.amount}>
        {copy.bankTotal}
        <strong>{displayAmount(bank.amountVnd, locale)}</strong>
      </p>
    </div>
  );
}
