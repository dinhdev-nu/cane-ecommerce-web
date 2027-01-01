import type { IntroReadiness } from "@/lib/motion/intro-playback";
import { getPageCriticalImages } from "../scene/page-images";

/** One deadline covers streaming, decoding and any responsive image changes. */
export function watchIntroPageReadiness(timeout: number, onReady: (state: IntroReadiness) => void) {
  let disposed = false;
  let pending = true;
  let generation = 0;
  let page: HTMLElement | undefined;
  const observer = new MutationObserver(() => discover());
  const timer = window.setTimeout(() => {
    stop();
    if (pending) onReady("fallback");
  }, timeout);
  const decode = () => {
    if (!page || disposed) return;
    const current = ++generation;
    pending = true;
    onReady("pending");
    void Promise.allSettled(getPageCriticalImages(page).map((image) => image.decode())).then(
      (results) => {
        if (disposed || current !== generation) return;
        pending = false;
        onReady(results.some((result) => result.status === "rejected") ? "fallback" : "ready");
      },
    );
  };
  const discover = () => {
    if (disposed || page) return;
    page = [
      ...document.querySelectorAll<HTMLElement>("main[data-page-path][data-motion-ready='true']"),
    ].find((candidate) => candidate.getClientRects().length > 0);
    if (!page) return;
    observer.disconnect();
    decode();
  };
  const stop = () => {
    disposed = true;
    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener("resize", decode);
  };
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-motion-ready"],
  });
  window.addEventListener("resize", decode);
  discover();
  return stop;
}
