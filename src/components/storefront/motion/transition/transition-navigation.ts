import { isStorefrontMotionPath, normalizeMotionPathname } from "@/lib/motion/transition-config";

export type TransitionDestination = { href: string; pathname: string; targetId?: string };
export type ScrollDestination = {
  pathname: string;
  targetId?: string;
  href?: string;
  history?: "push" | "replace";
};
type NavigationOptions = { sourceIsNotFound?: boolean; section?: string; top?: boolean };
export type StorefrontNavigation =
  | { kind: "route"; destination: TransitionDestination }
  | { kind: "scroll"; destination: ScrollDestination };

/** Decide once, before either the router or the scroll controller consumes a click. */
export function getStorefrontNavigation(
  href: string,
  currentHref: string,
  { sourceIsNotFound = false, section, top = false }: NavigationOptions = {},
): StorefrontNavigation | null {
  try {
    const current = new URL(currentHref);
    const next = new URL(href, current);
    const pathname = normalizeMotionPathname(next.pathname);
    if (
      !["http:", "https:"].includes(next.protocol) ||
      next.origin !== current.origin ||
      (!sourceIsNotFound && !isStorefrontMotionPath(current.pathname)) ||
      !isStorefrontMotionPath(pathname)
    )
      return null;
    const targetId = next.hash ? decodeURIComponent(next.hash.slice(1)) : undefined;
    // Only editorial links opt into a clean URL. Product/skip/deep links retain their hash.
    const clean = Boolean(section && section === targetId);
    const destinationHref = `${next.pathname}${next.search}${clean ? "" : next.hash}`;
    if (pathname !== normalizeMotionPathname(current.pathname)) {
      return {
        kind: "route",
        destination: {
          href: destinationHref,
          pathname,
          ...(targetId ? { targetId } : {}),
        },
      };
    }
    // Query changes belong to Next, even when they also contain a fragment.
    if (next.search !== current.search || (!targetId && !top)) return null;
    return {
      kind: "scroll",
      destination: {
        pathname,
        ...(targetId ? { targetId } : {}),
        href: destinationHref,
        history: clean || top ? "replace" : "push",
      },
    };
  } catch {
    return null;
  }
}

/** A native same-origin choice must not be overwritten by an earlier delayed push. */
export function shouldCancelQueuedTransition(href: string, currentHref: string) {
  try {
    const current = new URL(currentHref);
    const next = new URL(href, current);
    return ["http:", "https:"].includes(next.protocol) && next.origin === current.origin;
  } catch {
    return false;
  }
}

export function getTransitionAnchor(
  event: MouseEvent,
  { forCancellation = false }: { forCancellation?: boolean } = {},
) {
  if (
    (event.defaultPrevented && !forCancellation) ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  )
    return null;
  const target = event.target;
  const element = target instanceof Element ? target : null;
  const anchor = element?.closest<HTMLAnchorElement>("a[href]");
  if (
    !anchor ||
    anchor.hasAttribute("download") ||
    (anchor.target && anchor.target !== "_self") ||
    anchor.relList.contains("external") ||
    (!forCancellation &&
      (anchor.hasAttribute("data-transition-ignore") ||
        anchor.hasAttribute("data-transition-skip")))
  )
    return null;
  return anchor;
}
