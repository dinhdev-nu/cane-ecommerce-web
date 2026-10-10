"use client";
import { useRef, type ReactNode } from "react";
import { useStorefrontDialog } from "./use-storefront-dialog";
export function StorefrontDialog({
  children,
  id,
  labelId,
  open,
  onClose,
  className,
}: {
  children: ReactNode;
  id: string;
  labelId: string;
  open: boolean;
  onClose: () => void;
  className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useStorefrontDialog(ref, open, onClose);
  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={labelId}
      data-state={open ? "open" : "closed"}
      className={`storefront-dialog ${className}`}
    >
      {children}
    </dialog>
  );
}
