"use client";

import { useState } from "react";
import { useLocale } from "@/components/storefront/locale";
import { catalogCopy } from "../catalog-copy";
import styles from "./product-card.module.css";

/** An explicit control keeps the hover information available to touch/keyboard users. */
export function ProductInfo({
  id,
  name,
  format,
  use,
  unitLabel,
}: {
  id: string;
  name: string;
  format: string;
  use: string;
  unitLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const copy = catalogCopy[useLocale()];
  return (
    <>
      <button
        type="button"
        className={styles.infoToggle}
        aria-label={open ? copy.hideInfoLabel(name) : copy.showInfoLabel(name)}
        aria-expanded={open}
        aria-controls={`details-${id}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.stopPropagation();
            setOpen(false);
          }
        }}
      >
        {open ? copy.hideInfo : copy.showInfo}
      </button>
      <div className={styles.info} id={`details-${id}`} data-open={open} aria-hidden={!open}>
        <div className={styles.infoTitle}>
          <span>{copy.infoTitle}</span>
          <span>CANE</span>
        </div>
        <div className={styles.specs}>
          <div>
            {copy.source}
            <strong>{copy.cane}</strong>
          </div>
          <div>
            {copy.format}
            <strong>{format}</strong>
          </div>
          <div>
            {copy.use}
            <strong>{use}</strong>
          </div>
        </div>
        <div className={styles.infoFoot}>
          <span>{unitLabel}</span>
        </div>
      </div>
    </>
  );
}
