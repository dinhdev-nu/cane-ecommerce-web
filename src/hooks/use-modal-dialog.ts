"use client";

import { useEffect, type RefObject } from "react";
import { useScrollLock } from "./use-scroll-lock";

/** Native dialog provides focus containment and makes the background inert. */
export function useModalDialog(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useScrollLock(open);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const doc = dialog.ownerDocument;
    const previousFocus = doc.activeElement;
    const listeners = new AbortController();
    let pressedOutside = false;

    const outside = (event: MouseEvent) => {
      const bounds = dialog.getBoundingClientRect();
      return (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      );
    };

    dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault();
        onClose();
      },
      { signal: listeners.signal },
    );
    dialog.addEventListener(
      "pointerdown",
      (event) => {
        pressedOutside = event.target === dialog && outside(event);
      },
      { signal: listeners.signal },
    );
    dialog.addEventListener(
      "click",
      (event) => {
        if (pressedOutside && event.target === dialog && outside(event)) {
          onClose();
        }
        pressedOutside = false;
      },
      { signal: listeners.signal },
    );

    if (!dialog.open) dialog.showModal();

    return () => {
      listeners.abort();
      if (dialog.open) dialog.close();
      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected &&
        !doc.querySelector("dialog[open]")
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [ref, open, onClose]);
}
