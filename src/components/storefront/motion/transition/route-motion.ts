/** Browser-only coordination; route data can hydrate while entrances wait for the curtain. */
export const MOTION_RELEASE_EVENT = "storefront:route-motion-release";
export const MOTION_HOLD_EVENT = "storefront:route-motion-hold";

export function isVisualMotionLocked() {
  const html = document.documentElement;
  return html.dataset.initialIntro === "pending" || Boolean(html.dataset.routeMotionHold);
}

export function holdRouteMotion(pathname: string) {
  document.documentElement.dataset.routeMotionHold = pathname;
  document.dispatchEvent(new Event(MOTION_HOLD_EVENT));
}

export function releaseRouteMotion() {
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
export function afterRouteTransition(root: HTMLElement, start: () => void) {
  if (!isRouteMotionHeld(root)) {
    start();
    return () => {};
  }
  const release = () => {
    if (isRouteMotionHeld(root)) return;
    document.removeEventListener(MOTION_RELEASE_EVENT, release);
    start();
  };
  document.addEventListener(MOTION_RELEASE_EVENT, release);
  return () => document.removeEventListener(MOTION_RELEASE_EVENT, release);
}
