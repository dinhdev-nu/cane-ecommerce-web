import { Notice } from "../../commerce/panel";
import panel from "../../commerce/panel.module.css";
import styles from "./checkout-dialog.module.css";

export function CheckoutRetryNotice({
  message,
  retryLabel,
  onRetry,
}: {
  message: string;
  retryLabel: string;
  onRetry: () => void;
}) {
  return (
    <div className={styles.retryNotice}>
      <Notice role="alert">{message}</Notice>
      <button type="button" className={panel.button} onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}
