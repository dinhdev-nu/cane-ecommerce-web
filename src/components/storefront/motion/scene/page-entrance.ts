import { afterRouteTransition } from "../transition/route-motion";

/** Wait for finite visible entrances, never the hero's ambient/scroll animation. */
export function afterPageEntrance(page: HTMLElement, start: () => void) {
  let frame = 0;
  let disposed = false;
  let observer: MutationObserver | undefined;
  const check = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (disposed) return;
      const scope = page.querySelector<HTMLElement>("[data-motion-scope]");
      if (scope?.dataset.motionReady !== "true") return;
      const entering = [...page.querySelectorAll<HTMLElement>("[data-entrance-active]")].some(
        (element) => {
          const bounds = element.getBoundingClientRect();
          return (
            element.getClientRects().length > 0 && bounds.bottom > 0 && bounds.top < innerHeight
          );
        },
      );
      if (entering) return;
      observer?.disconnect();
      start();
    });
  };
  const stopWaiting = afterRouteTransition(page, () => {
    observer = new MutationObserver(check);
    observer.observe(page, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-motion-ready", "data-entrance-active"],
    });
    check();
  });
  return () => {
    disposed = true;
    stopWaiting();
    observer?.disconnect();
    cancelAnimationFrame(frame);
  };
}
