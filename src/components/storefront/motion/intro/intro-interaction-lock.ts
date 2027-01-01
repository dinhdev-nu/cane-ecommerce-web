/** Lock only hydrated content; the route can still stream after the shell. */
export function lockIntroInteraction() {
  const content = new Map<HTMLElement, boolean>();
  const lock = () => {
    document
      .querySelectorAll<HTMLElement>(
        "header[data-motion-ready='true'], main[data-page-path], footer, [data-cart-trigger]",
      )
      .forEach((element) => {
        const hydrated =
          element.dataset.motionReady === "true" ||
          element.matches("[data-cart-trigger]") ||
          (element.matches("footer") &&
            element.querySelector("[data-motion-scope][data-motion-ready='true']"));
        if (!hydrated || content.has(element)) return;
        content.set(element, element.inert);
        element.inert = true;
      });
  };
  const observer = new MutationObserver(lock);
  observer.observe(document.body, {
    attributes: true,
    subtree: true,
    attributeFilter: ["data-motion-ready"],
  });
  lock();
  return () => {
    observer.disconnect();
    content.forEach((previousInert, element) => {
      element.inert = previousInert;
    });
    content.clear();
  };
}
