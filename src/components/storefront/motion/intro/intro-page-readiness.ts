import { getPageCriticalImages } from "../scene/page-images";

/** Discover streamed/hydrated content early; never wait for below-the-fold artwork. */
export function watchIntroPageReadiness(timeout: number, onReady: (ready: boolean) => void) {
  let disposed = false;
  let generation = 0;
  let timer = 0;
  let page: HTMLElement | undefined;
  const observer = new MutationObserver(() => discover());
  const decode = () => {
    if (!page || disposed) return;
    const current = ++generation;
    window.clearTimeout(timer);
    onReady(false);
    const complete = () => {
      if (disposed || current !== generation) return;
      window.clearTimeout(timer);
      onReady(true);
    };
    timer = window.setTimeout(complete, timeout);
    void Promise.allSettled(getPageCriticalImages(page).map((image) => image.decode())).then(
      complete,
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
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-motion-ready"],
  });
  window.addEventListener("resize", decode);
  discover();
  return () => {
    disposed = true;
    generation++;
    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener("resize", decode);
  };
}
