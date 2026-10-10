"use client";

import { useEffect, useRef, type RefObject } from "react";

function isHiddenHeaderControl(element: HTMLElement) {
  return element.closest('header[data-hidden="true"]') !== null;
}

/** A dialog plus the shell's menu/cart toggles form one keyboard scope. */
export function useStorefrontDialog(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void,
) {
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!open) return;
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    const doc = dialog.ownerDocument;
    const previousFocus = doc.activeElement;
    const listeners = new AbortController();
    const controls = () =>
      Array.from(
        doc.querySelectorAll<HTMLElement>(
          `#${dialog.id} a[href], #${dialog.id} button:not([disabled]), [data-overlay-control]`,
        ),
      ).filter(
        (control) =>
          control.getClientRects().length > 0 &&
          !control.closest("[inert]") &&
          !isHiddenHeaderControl(control),
      );

    // Non-modal native dialog: the two visible shell toggles remain operable.
    // useOverlayBackground separately locks/inerts the content below it.
    if (!dialog.open) dialog.show();
    const first = dialog.querySelector<HTMLElement>(
      "a[href], button:not([disabled])",
    );
    first?.focus({ preventScroll: true });
    doc.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        } else if (event.key === "Tab") {
          const targets = controls();
          const index = targets.indexOf(doc.activeElement as HTMLElement);
          const next = event.shiftKey
            ? index <= 0
              ? targets.length - 1
              : index - 1
            : (index + 1) % targets.length;
          event.preventDefault();
          targets[next]?.focus({ preventScroll: true });
        }
      },
      { signal: listeners.signal },
    );
    dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault();
        onClose();
      },
      { signal: listeners.signal },
    );

    return () => {
      listeners.abort();
      const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? 0
        : 240;
      closeTimer.current = setTimeout(() => {
        dialog.close();
        if (doc.querySelector('dialog[data-state="open"][open]')) return;
        const target =
          previousFocus instanceof HTMLElement &&
          previousFocus.isConnected &&
          previousFocus.getClientRects().length &&
          !isHiddenHeaderControl(previousFocus) &&
          !previousFocus.closest("[inert], dialog:not([open])")
            ? previousFocus
            : doc.querySelector<HTMLElement>("[data-cart-trigger]");
        target?.focus({ preventScroll: true });
      }, duration);
    };
  }, [ref, open, onClose]);

  useEffect(
    () => () => {
      if (closeTimer.current !== null) clearTimeout(closeTimer.current);
      ref.current?.close();
    },
    [ref],
  );
}
