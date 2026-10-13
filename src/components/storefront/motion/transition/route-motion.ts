/** Browser-only coordination; route data can hydrate while entrances wait for the curtain. */
const RELEASE_EVENT = "storefront:route-motion-release";

export function holdRouteMotion(pathname: string) {
  document.documentElement.dataset.routeMotionHold = pathname;
}

export function releaseRouteMotion() {
  delete document.documentElement.dataset.routeMotionHold;
  document.dispatchEvent(new Event(RELEASE_EVENT));
}

export function isRouteMotionHeld(root: HTMLElement) {
  const page = root.closest<HTMLElement>("[data-page-path]");
  return Boolean(page && page.dataset.pagePath === document.documentElement.dataset.routeMotionHold);
}

/** Cleanup removes the callback when Next Activity suspends the retained route. */
export function afterRouteTransition(root: HTMLElement, start: () => void) {
  if (!isRouteMotionHeld(root)) {
    start();
    return () => {};
  }
  const release = () => {
    if (isRouteMotionHeld(root)) return;
    document.removeEventListener(RELEASE_EVENT, release);
    start();
  };
  document.addEventListener(RELEASE_EVENT, release);
  return () => document.removeEventListener(RELEASE_EVENT, release);
}
