import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { commerceCopy } from "../commerce-copy";
import { Notice } from "./panel";
import panel from "./panel.module.css";
import styles from "./copy-fields.module.css";

type CopyField = {
  label: string;
  value: string;
  action: string;
  bankName?: string;
};

type CopyResult = "done" | "error";

export function CopyFields({ fields }: { fields: readonly CopyField[] }) {
  const latest = useRef(0);
  const [feedback, setFeedback] = useState<{ field: CopyField; result: CopyResult } | null>(null);

  useEffect(() => {
    if (feedback?.result !== "done") return;
    const timeout = window.setTimeout(() => setFeedback(null), 1750);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function copy(field: CopyField) {
    const attempt = ++latest.current;
    setFeedback(null);
    let result: CopyResult;
    try {
      await navigator.clipboard.writeText(field.value);
      result = "done";
    } catch {
      result = "error";
    }
    // A delayed result must not replace feedback for the last button pressed.
    if (attempt === latest.current) setFeedback({ field, result });
  }

  return fields.map((field) => (
    <CopyRow
      key={field.action}
      field={field}
      stacked={fields.length > 1}
      result={
        feedback?.field.action === field.action && feedback.field.value === field.value
          ? feedback.result
          : null
      }
      onCopy={copy}
    />
  ));
}

function CopyRow({
  field,
  stacked,
  result,
  onCopy,
}: {
  field: CopyField;
  stacked: boolean;
  result: CopyResult | null;
  onCopy: (field: CopyField) => Promise<void>;
}) {
  const copy = commerceCopy[useLocale()];
  const { label, value, action, bankName } = field;
  return (
    <div className={stacked ? styles.stacked : styles.single} data-panel-copy="">
      <div className={styles.row}>
        <div>
          <p>
            {label}
            {bankName && <b>{bankName}</b>}
          </p>
          <strong>
            {bankName && /^\d{10}$/.test(value) ? (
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
          data-copied={result === "done" || undefined}
          aria-label={action}
          type="button"
          onClick={() => void onCopy(field)}
        >
          <PanelIcon name={result === "done" ? "check" : "copy"} />
          {result === "done" ? copy.copiedButton : copy.copy}
        </button>
      </div>
      {result === "done" && (
        <span className="sr-only" role="status">
          {copy.copied}
        </span>
      )}
      {result === "error" && (
        <Notice inline>
          <span className={styles.desktop}>{bankName ? copy.accountFail : copy.contentFail}</span>
          <span className={styles.touch}>{bankName ? copy.accountTouch : copy.contentTouch}</span>
        </Notice>
      )}
    </div>
  );
}
