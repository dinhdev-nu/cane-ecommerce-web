"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./panel-scroll-hint.module.css";

export function ScrollablePanelContent({
  children,
  active,
}: {
  children: ReactNode;
  active: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [moreBelow, setMoreBelow] = useState(false);

  useEffect(() => {
    const root = scrollRef.current;
    const content = contentRef.current;
    if (!active || !root || !content) return;

    const updateScrollPosition = () => {
      setMoreBelow(root.scrollHeight - root.clientHeight - root.scrollTop > 2);
    };
    const resizeObserver = new ResizeObserver(updateScrollPosition);
    resizeObserver.observe(root);
    resizeObserver.observe(content);
    root.addEventListener("scroll", updateScrollPosition, { passive: true });
    updateScrollPosition();
    return () => {
      resizeObserver.disconnect();
      root.removeEventListener("scroll", updateScrollPosition);
    };
  }, [active]);

  const showHint = active && moreBelow;

  return (
    <>
      <div ref={scrollRef} className={styles.viewport}>
        <div ref={contentRef} className={styles.content}>
          {children}
        </div>
      </div>
      <div className={styles.hint} data-visible={showHint ? "true" : undefined} aria-hidden="true">
        {showHint && (
          <span>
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
        )}
      </div>
    </>
  );
}
