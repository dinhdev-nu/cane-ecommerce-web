/** Hidden Activities and the outgoing main must never satisfy an incoming route. */
export function getReadyDestinationPage(pathname: string, pages: Iterable<HTMLElement>) {
  return [...pages].find(
    (page) =>
      page.dataset.pagePath === pathname &&
      page.getClientRects().length > 0 &&
      page.dataset.motionReady === "true",
  );
}
