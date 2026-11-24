"use client";
import { useCallback, useRef, type ReactNode } from "react";
import { usePanelMotion } from "../motion/panels/use-panel-motion";
import type { PanelMotionVariant } from "@/lib/motion/panel-presets";
import { useStorefrontDialog } from "./use-storefront-dialog";
import { ScrollablePanelContent } from "./panel-scroll-hint";
import styles from "./panel-scroll-hint.module.css";
export function StorefrontDialog({
  children,
  id,
  labelId,
  open,
  onClose,
  className,
  motion,
  onExited,
  showScrollHint = false,
}: {
  children: ReactNode;
  id: string;
  labelId: string;
  open: boolean;
  onClose: () => void;
  className: string;
  motion: PanelMotionVariant;
  onExited: () => void;
  showScrollHint?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const restoreFocus = useStorefrontDialog(ref, open, onClose);
  const finishExit = useCallback(() => {
    onExited();
    restoreFocus();
  }, [onExited, restoreFocus]);
  usePanelMotion(ref, open, motion, finishExit);
  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={labelId}
      data-state={open ? "open" : "closed"}
      data-motion={motion}
      className={`storefront-dialog ${className}${showScrollHint ? ` ${styles.withScrollHint}` : ""}`}
    >
      {showScrollHint ? (
        <ScrollablePanelContent active={open}>{children}</ScrollablePanelContent>
      ) : (
        children
      )}
    </dialog>
  );
}
