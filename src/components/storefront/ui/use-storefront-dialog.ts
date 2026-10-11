"use client";

import {
  useEffect,
  useCallback,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";

function isHiddenHeaderControl(element: HTMLElement) {
  return element.closest('header[data-hidden="true"]') !== null;
}

function revealDialogControl(target: HTMLElement, dialog: HTMLDialogElement) {
  // Reveal inside each scroll container, without moving the page under the overlay.
  for (
    let parent = target.parentElement;
    parent && dialog.contains(parent);
    parent = parent.parentElement
  ) {
    if (!/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) continue;
    const bounds = parent.getBoundingClientRect();
    const control = target.getBoundingClientRect();
    const top = bounds.top + parent.clientTop;
    const bottom = top + parent.clientHeight;
    if (control.top < top) parent.scrollTop -= top - control.top;
    else if (control.bottom > bottom)
      parent.scrollTop += control.bottom - bottom;
  }
}

/** Keyboard scope is independent of the panel's GSAP presentation. */
export function useStorefrontDialog(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void,
) {
  const pathname = usePathname();
  const previousFocus = useRef<Element | null>(null);
  const focusFrame = useRef<number | null>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const doc = dialog.ownerDocument;
    previousFocus.current = doc.activeElement;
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
          const target = targets[next];
          target?.focus({ preventScroll: true });
          if (target && dialog.contains(target))
            revealDialogControl(target, dialog);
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
    return () => listeners.abort();
  }, [ref, open, onClose]);
  useEffect(() => {
    if (open)
      ref.current
        ?.querySelector<HTMLElement>("a[href], button:not([disabled])")
        ?.focus({ preventScroll: true });
  }, [ref, open]);
  const restoreFocus = useCallback(() => {
    if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
    // The provider removes inert/scroll lock before the next frame.
    focusFrame.current = requestAnimationFrame(() => {
      focusFrame.current = null;
      const doc = ref.current?.ownerDocument;
      if (!doc || doc.querySelector('dialog[data-state="open"][open]')) return;
      const previous = previousFocus.current;
      const target =
        previous instanceof HTMLElement &&
        previous.isConnected &&
        previous.getClientRects().length > 0 &&
        !isHiddenHeaderControl(previous) &&
        !previous.closest("[inert], dialog:not([open])")
          ? previous
          : doc.querySelector<HTMLElement>("[data-cart-trigger]");
      target?.focus({ preventScroll: true });
    });
  }, [ref]);
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => {
      if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
      // A route change dismisses old presentation before the new page paints.
      dialog?.close();
    };
  }, [ref, pathname]);
  return restoreFocus;
}
