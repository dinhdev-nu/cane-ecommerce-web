import type { ScrollDestination } from "../transition/transition-navigation";

export const NAVIGATION_SCROLL_EVENT = "storefront:navigation-scroll";
export const NAVIGATION_RESET_EVENT = "storefront:navigation-reset";

export function requestNavigationScroll(destination: ScrollDestination) {
  document.dispatchEvent(new CustomEvent(NAVIGATION_SCROLL_EVENT, { detail: destination }));
}

/** The closed curtain owns this immediate reset; anchors always wait for all locks. */
export function resetNavigationScroll(pathname: string) {
  document.dispatchEvent(new CustomEvent(NAVIGATION_RESET_EVENT, { detail: pathname }));
}

/** IDs may occur in a retained, hidden Next Activity before the active page. */
export function getActiveScrollTarget(page: HTMLElement, targetId?: string) {
  if (!targetId || page.id === targetId) return page;
  return [...page.querySelectorAll<HTMLElement>("[id]")].find(
    (target) => target.id === targetId && target.getClientRects().length > 0,
  );
}

export function updateScrollHistory(destination: ScrollDestination) {
  if (!destination.href || !destination.history) return;
  const next = new URL(destination.href, window.location.href);
  if (next.href === window.location.href) return;
  // Preserve Next's private history fields for Back/Forward and Activity restoration.
  window.history[destination.history === "replace" ? "replaceState" : "pushState"](
    window.history.state,
    "",
    next.pathname + next.search + next.hash,
  );
}
