"use client";

import {
  useEffect,
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { useStorefrontUI } from "@/features/storefront/ui-shell/storefront-ui-provider";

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
    const style = getComputedStyle(parent);
    if (!/(auto|scroll)/.test(style.overflowY)) continue;
    const bounds = parent.getBoundingClientRect();
    const control = target.getBoundingClientRect();
    const top = bounds.top + parent.clientTop;
    const bottom = top + parent.clientHeight - (parseFloat(style.scrollPaddingBottom) || 0);
    if (control.top < top) parent.scrollTop -= top - control.top;
    else if (control.bottom > bottom) parent.scrollTop += control.bottom - bottom;
  }
}

/** Only the active dialog owns dismissal and keyboard handling. */
export function useStorefrontDialog(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  onClose: () => void,
) {
  const pathname = usePathname();
  const { activePanel, backdropRef, lastInputWasTouch } = useStorefrontUI();
  const requestClose = useEffectEvent(onClose);
  const previousFocus = useRef<Element | null>(null);
  const focusFrame = useRef<number | null>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const doc = dialog.ownerDocument;
    previousFocus.current = doc.activeElement;
    const labelId = dialog.getAttribute("aria-labelledby");
    const title = lastInputWasTouch.current && labelId ? doc.getElementById(labelId) : null;
    const touchTitle = title && dialog.contains(title) ? title : null;
    // The native show() call can focus a control before the passive effect runs.
    if (touchTitle) {
      touchTitle.tabIndex = -1;
      touchTitle.setAttribute("autofocus", "");
      touchTitle.setAttribute("data-dialog-touch-title", "");
    }
    const listeners = new AbortController();
    backdropRef.current?.addEventListener(
      "click",
      (event) => {
        // Checkout can shrink under a repeated click as it changes steps.
        if (activePanel !== "checkout" || event.detail < 2) requestClose();
      },
      { signal: listeners.signal },
    );
    const controls = () =>
      Array.from(
        doc.querySelectorAll<HTMLElement>(
          `#${dialog.id} :is(a[href], button, input, select, textarea, [tabindex]), [data-overlay-control]`,
        ),
      ).filter(
        (control) =>
          control.tabIndex >= 0 &&
          !control.matches(":disabled") &&
          control.getClientRects().length > 0 &&
          getComputedStyle(control).visibility === "visible" &&
          !control.closest("[inert], [hidden]") &&
          !isHiddenHeaderControl(control),
      );
    doc.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          requestClose();
        } else if (event.key === "Tab") {
          const targets = controls();
          const index = targets.indexOf(doc.activeElement as HTMLElement);
          const next = event.shiftKey
            ? index <= 0
              ? targets.length - 1
              : index - 1
            : (index + 1) % targets.length;
          event.preventDefault();
          const target =
            index < 0 && !event.shiftKey
              ? (targets.find((control) => dialog.contains(control)) ?? targets[next])
              : targets[next];
          target?.focus({ preventScroll: true });
          if (target && dialog.contains(target)) revealDialogControl(target, dialog);
        }
      },
      { signal: listeners.signal },
    );
    dialog.addEventListener(
      "cancel",
      (event) => {
        event.preventDefault();
        requestClose();
      },
      { signal: listeners.signal },
    );
    return () => {
      listeners.abort();
      touchTitle?.removeAttribute("autofocus");
      touchTitle?.removeAttribute("data-dialog-touch-title");
      touchTitle?.removeAttribute("tabindex");
    };
  }, [ref, open, activePanel, backdropRef, lastInputWasTouch]);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const target =
      dialog.querySelector<HTMLElement>("[data-dialog-touch-title]") ??
      dialog.querySelector<HTMLElement>("a[href], button:not([disabled])");
    if (dialog.ownerDocument.activeElement !== target) target?.focus({ preventScroll: true });
  }, [ref, open]);
  const restoreFocus = useCallback(() => {
    if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
    // The provider removes inert/scroll lock before the next frame.
    focusFrame.current = requestAnimationFrame(() => {
      focusFrame.current = null;
      if (lastInputWasTouch.current) return;
      const doc = ref.current?.ownerDocument;
      if (!doc || doc.querySelector('dialog[data-state="open"][open]')) return;
      const previous = previousFocus.current;
      const target =
        previous instanceof HTMLElement &&
        previous !== doc.body &&
        previous.isConnected &&
        previous.getClientRects().length > 0 &&
        !isHiddenHeaderControl(previous) &&
        !previous.closest("[inert], dialog:not([open])")
          ? previous
          : (doc.querySelector<HTMLElement>(
              `[data-overlay-control][aria-controls="${ref.current?.id}"]`,
            ) ?? doc.querySelector<HTMLElement>("[data-cart-trigger]"));
      target?.focus({ preventScroll: true });
    });
  }, [ref, lastInputWasTouch]);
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
