"use client";
import { useLocale } from "@/components/storefront/locale";
import { shellCopy } from "@/components/storefront/shell-copy";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./panel-scroll-hint.module.css";

export function ScrollablePanelContent({
  children,
  active,
}: {
  children: ReactNode;
  active: boolean;
}) {
  const copy = shellCopy[useLocale()];
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = scrollRef.current;
    const content = contentRef.current;
    const hint = hintRef.current;
    if (!active || !root || !content || !hint) return;

    const updateHint = () => {
      const moreBelow = root.scrollHeight - root.clientHeight - root.scrollTop > 2;
      hint.toggleAttribute("data-visible", moreBelow);
    };
    // Measure again before paint when the native dialog opens and its viewport gains a size.
    const resizeObserver = new ResizeObserver(updateHint);
    resizeObserver.observe(root);
    resizeObserver.observe(content);
    root.addEventListener("scroll", updateHint, { passive: true });
    updateHint();
    return () => {
      resizeObserver.disconnect();
      root.removeEventListener("scroll", updateHint);
      hint.removeAttribute("data-visible");
    };
  }, [active]);

  return (
    <>
      <div ref={scrollRef} className={styles.viewport}>
        <div ref={contentRef} className={styles.content}>
          {children}
        </div>
      </div>
      <div ref={hintRef} className={styles.hint} aria-hidden="true">
        <span>
          {copy.scrollForMore}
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
