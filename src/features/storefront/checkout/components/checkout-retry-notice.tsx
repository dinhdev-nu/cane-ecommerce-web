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
    <div role="alert" className={styles.retryNotice}>
      <p>{message}</p>
      <button type="button" className={styles.secondary} onClick={onRetry}>
        {retryLabel}
      </button>
    </div>
  );
}
