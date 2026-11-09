/** A one-use continuation for the global 404's separate Next.js root document. */
export const documentTransitionKey = "cane:404-transition";
export const documentTransitionMaxAge = 15000;

export function rememberDocumentTransition(destination: {
  pathname: string;
  href: string;
  targetId?: string;
}) {
  try {
    window.sessionStorage.setItem(
      documentTransitionKey,
      JSON.stringify({
        pathname: destination.pathname,
        href: destination.href,
        targetId: destination.targetId,
        createdAt: Date.now(),
      }),
    );
  } catch {
    // Storage may be unavailable; ordinary document loading still works.
  }
}
