/** Only eager artwork in the visible responsive layout gates an intro. */
export function getPageCriticalImages(page: HTMLElement) {
  return [...page.querySelectorAll<HTMLImageElement>("img[fetchpriority='high'], img[loading='eager']")]
    .filter(image => {
      if (!image.getClientRects().length) return false;
      const bounds = image.getBoundingClientRect();
      return bounds.bottom > 0 && bounds.top < window.innerHeight;
    });
}
