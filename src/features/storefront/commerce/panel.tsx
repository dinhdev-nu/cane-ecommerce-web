import Image from "next/image";
import type { ReactNode, Ref } from "react";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { storefrontAssets } from "@/config/storefront/assets";
import styles from "./panel.module.css";

export function PanelHeader({
  id,
  kicker,
  children,
  closeLabel,
  onClose,
  disabled,
  buttonRef,
}: {
  id: string;
  kicker: ReactNode;
  children: ReactNode;
  closeLabel: string;
  onClose: () => void;
  disabled?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <div className={styles.heading}>
      <p className={styles.kicker} data-panel-kicker="">
        {kicker}
      </p>
      <h2 id={id}>{children}</h2>
      <button
        type="button"
        className={styles.close}
        ref={buttonRef}
        aria-label={closeLabel}
        disabled={disabled}
        onClick={onClose}
      >
        <Image src={storefrontAssets.icons.close.src} alt="" width={25} height={25} />
      </button>
    </div>
  );
}

export function WarningIcon() {
  return (
    <span className={styles.warning} aria-hidden="true">
      !
    </span>
  );
}

export function PanelNote({
  children,
  icon = "info",
  className,
  role,
}: {
  children: ReactNode;
  icon?: "info" | "clock" | "truck";
  className?: string;
  role?: "status";
}) {
  return (
    <p className={className ? styles.note + " " + className : styles.note} role={role}>
      <PanelIcon name={icon} />
      {children}
    </p>
  );
}

export function Notice({
  children,
  title,
  icon = "warning",
  inline = false,
  role = "status",
}: {
  children: ReactNode;
  title?: ReactNode;
  icon?: "warning" | "info" | "clock";
  inline?: boolean;
  role?: "alert" | "status";
}) {
  return (
    <div className={inline ? styles.inline : styles.notice} role={role}>
      {icon === "warning" ? (
        <WarningIcon />
      ) : (
        <span className={styles.noticeIcon}>
          <PanelIcon name={icon} size={inline ? 16 : 18} />
        </span>
      )}
      <div>
        {title && <strong>{title}</strong>}
        {children}
      </div>
    </div>
  );
}
