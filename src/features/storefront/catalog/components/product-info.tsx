"use client";

import { useState } from "react";
import styles from "./product-card.module.css";

/** An explicit control keeps the hover information available to touch/keyboard users. */
export function ProductInfo({
  id,
  name,
  format,
  use,
}: {
  id: string;
  name: string;
  format: string;
  use: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={styles.infoToggle}
        aria-label={`Product info: ${name}`}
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
        {open ? "CLOSE INFO" : "PRODUCT INFO"}
      </button>
      <div
        className={styles.info}
        id={`details-${id}`}
        data-open={open}
        aria-hidden={!open}
      >
        <div className={styles.infoTitle}>
          <span>PRODUCT INFO</span>
          <span>CANE</span>
        </div>
        <div className={styles.specs}>
          <div>
            SOURCE<strong>CANE</strong>
          </div>
          <div>
            FORMAT<strong>{format}</strong>
          </div>
          <div>
            USE<strong>{use}</strong>
          </div>
        </div>
        <div className={styles.infoFoot}>
          <span>CANE RANGE</span>
          <span>MORE GOOD</span>
        </div>
      </div>
    </>
  );
}
