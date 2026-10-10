"use client";
import { useRef, type ReactNode } from "react";
import { useModalDialog } from "@/hooks/use-modal-dialog";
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
  useModalDialog(ref, open, onClose);
  return (
    <dialog ref={ref} id={id} aria-labelledby={labelId} className={className}>
      {children}
    </dialog>
  );
}
