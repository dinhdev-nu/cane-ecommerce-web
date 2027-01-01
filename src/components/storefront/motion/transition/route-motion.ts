/** Browser-only coordination; route data can hydrate while entrances wait for the curtain. */
const ENTRANCE_EVENT = "storefront:page-entrance";
export const MOTION_RELEASE_EVENT = "storefront:route-motion-release";
export const MOTION_HOLD_EVENT = "storefront:route-motion-hold";

export function isVisualMotionLocked() {
  const html = document.documentElement;
  return html.dataset.initialIntro === "pending" || Boolean(html.dataset.routeMotionHold);
}

export function holdRouteMotion(pathname: string) {
  delete document.documentElement.dataset.pageEntrance;
  document.documentElement.dataset.routeMotionHold = pathname;
  document.dispatchEvent(new Event(MOTION_HOLD_EVENT));
}

/** Start visual entrances under the receding waves. Scroll and dialogs stay locked. */
export function startPageEntrance() {
  document.documentElement.dataset.pageEntrance = "true";
  document.dispatchEvent(new Event(ENTRANCE_EVENT));
}

export function releaseRouteMotion() {
  delete document.documentElement.dataset.pageEntrance;
  delete document.documentElement.dataset.routeMotionHold;
  document.dispatchEvent(new Event(MOTION_RELEASE_EVENT));
}

export function isRouteMotionHeld(root: HTMLElement) {
  if (document.documentElement.dataset.initialIntro === "pending") return true;
  const page = root.closest<HTMLElement>("[data-page-path]");
  return Boolean(
    page && page.dataset.pagePath === document.documentElement.dataset.routeMotionHold,
  );
}

/** Cleanup removes the callback when Next Activity suspends the retained route. */
export function afterRouteTransition(
  root: HTMLElement,
  start: () => void,
  when: "complete" | "reveal" = "complete",
) {
  const cleanup = () => {
    document.removeEventListener(MOTION_RELEASE_EVENT, check);
    if (when === "reveal") document.removeEventListener(ENTRANCE_EVENT, check);
  };
  const check = () => {
    const entering = when === "reveal" && document.documentElement.dataset.pageEntrance;
    if (!entering && isRouteMotionHeld(root)) return;
    cleanup();
    start();
  };
  document.addEventListener(MOTION_RELEASE_EVENT, check);
  if (when === "reveal") document.addEventListener(ENTRANCE_EVENT, check);
  check();
  return cleanup;
}
