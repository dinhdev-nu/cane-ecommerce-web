import {
  isStorefrontMotionPath,
  normalizeMotionPathname,
} from "@/lib/motion/transition-config";

export type TransitionDestination = { href: string; pathname: string };

/** A native route/search/hash choice supersedes an earlier delayed route push. */
export function shouldCancelQueuedTransition(href: string, currentHref: string) {
  try {
    const current = new URL(currentHref);
    const next = new URL(href, current);
    return (
      ["http:", "https:"].includes(next.protocol) &&
      next.origin === current.origin &&
      (normalizeMotionPathname(next.pathname) === normalizeMotionPathname(current.pathname) ||
        Boolean(next.hash))
    );
  } catch {
    return false;
  }
}

/** Only cross-page, same-origin Cane navigation receives a curtain. */
export function getTransitionDestination(
  href: string,
  currentHref: string,
  sourceIsNotFound = false,
): TransitionDestination | null {
  try {
    const current = new URL(currentHref);
    const next = new URL(href, current);
    const pathname = normalizeMotionPathname(next.pathname);
    if (
      !["http:", "https:"].includes(next.protocol) ||
      next.origin !== current.origin ||
      next.hash ||
      (!sourceIsNotFound && !isStorefrontMotionPath(current.pathname)) ||
      !isStorefrontMotionPath(pathname) ||
      pathname === normalizeMotionPathname(current.pathname)
    )
      return null;
    return { href: `${next.pathname}${next.search}`, pathname };
  } catch {
    return null;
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
    (!forCancellation && (
      anchor.hasAttribute("data-transition-ignore") ||
      anchor.hasAttribute("data-transition-skip")
    ))
  )
    return null;
  return anchor;
}
