"use client";
import { useCallback, useRef, type ReactNode } from "react";
import { usePanelMotion } from "../motion/panels/use-panel-motion";
import type { PanelMotionVariant } from "@/lib/motion/panel-presets";
import { useStorefrontDialog } from "./use-storefront-dialog";
import { PanelScrollHint } from "./panel-scroll-hint";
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
      className={`storefront-dialog ${className}`}
    >
      {children}
      {showScrollHint ? <PanelScrollHint scrollRef={ref} active={open} /> : null}
    </dialog>
  );
}
