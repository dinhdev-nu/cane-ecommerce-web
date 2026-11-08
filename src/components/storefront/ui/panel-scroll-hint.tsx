"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "./panel-scroll-hint.module.css";

/** Observe the content end, so resize and scroll only update a boolean. */
export function PanelScrollHint({
  scrollRef,
  active,
}: {
  scrollRef: RefObject<HTMLElement | null>;
  active: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const [moreBelow, setMoreBelow] = useState(false);

  useEffect(() => {
    const root = scrollRef.current;
    const end = endRef.current;
    if (!active || !root || !end) return;

    const observer = new IntersectionObserver(([entry]) => setMoreBelow(!entry.isIntersecting), {
      root,
      rootMargin: "0px 0px 2px 0px",
      threshold: 0,
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [active, scrollRef]);

  return (
    <>
      <div ref={endRef} className={styles.end} aria-hidden="true" />
      <div
        className={styles.hint}
        data-visible={active && moreBelow ? "true" : undefined}
        aria-hidden="true"
      >
        <span className={styles.label}>
          SCROLL FOR MORE
          <svg viewBox="0 0 16 16" fill="none">
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </>
  );
}
