import styles from "./rolling-label.module.css";

/** The second copy is visual only; the control keeps one accessible name. */
export function RollingLabel({ children }: { children: string }) {
  return (
    <span className={styles.label}>
      <span className={styles.original}>{children}</span>
      <span className={styles.copy} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
