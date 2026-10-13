"use client";

/** Runs during HTML parsing, before artwork can flash ahead of its entrance. */
export function MotionPrepaint() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `var caneHtml=document.documentElement;caneHtml.setAttribute('data-storefront-motion','pending');if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){caneHtml.setAttribute('data-initial-intro','pending')}setTimeout(function(){caneHtml.removeAttribute('data-storefront-motion');if(!document.querySelector('[data-initial-intro-ready]')){caneHtml.removeAttribute('data-initial-intro');document.dispatchEvent(new Event('storefront:route-motion-release'))}},8000);`,
      }}
    />
  );
}
