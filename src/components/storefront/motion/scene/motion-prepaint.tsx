"use client";

/** Runs during HTML parsing, before artwork can flash ahead of its entrance. */
export function MotionPrepaint() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `document.documentElement.setAttribute('data-storefront-motion','pending');setTimeout(function(){document.documentElement.removeAttribute('data-storefront-motion')},8000);`,
      }}
    />
  );
}
