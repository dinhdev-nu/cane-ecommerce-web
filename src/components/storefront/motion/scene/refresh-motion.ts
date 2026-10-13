import { ScrollTrigger } from "gsap/ScrollTrigger";

let timer: ReturnType<typeof setTimeout> | undefined;
const requests = new Set<object>();

/** Coalesce newly hydrated scopes; matchMedia already refreshes breakpoint changes. */
export function requestMotionRefresh() {
  const request = {};
  requests.add(request);
  clearTimeout(timer);
  timer = setTimeout(() => {
    requests.clear();
    timer = undefined;
    ScrollTrigger.refresh();
  }, 180);
  return () => {
    requests.delete(request);
    if (!requests.size) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
}
