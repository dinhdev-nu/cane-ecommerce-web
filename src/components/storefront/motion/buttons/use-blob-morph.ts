"use client";

import type { RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { shopBlob } from "@/lib/motion/shop-blob";

gsap.registerPlugin(useGSAP);

/** MorphSVG is loaded on first hover/focus, outside the initial route bundle. */
export function useBlobMorph(ref: RefObject<HTMLAnchorElement | null>) {
  useGSAP(
    () => {
      const root = ref.current;
      const path = root?.querySelector<SVGPathElement>("[data-blob-path]");
      if (!root || !path) return;
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        (_, contextSafe) => {
          if (!contextSafe) return;
          let disposed = false;
          let hovered = false;
          let focused = false;
          let ready: Promise<unknown> | null = null;
          let tween: gsap.core.Tween | null = null;
          const animate = contextSafe(() => {
            if (disposed) return;
            tween?.kill();
            const active = hovered || focused;
            tween = gsap.to(path, {
              morphSVG: {
                shape: active ? shopBlob.hover : shopBlob.normal,
                shapeIndex: 0,
              },
              duration: active ? 0.6 : 0.45,
              ease: active ? "elastic.out(1, 0.5)" : "power3.out",
              overwrite: "auto",
            });
          });
          const update = () => {
            ready ??= import("gsap/MorphSVGPlugin").then(
              ({ MorphSVGPlugin }) => {
                if (!disposed) gsap.registerPlugin(MorphSVGPlugin);
              },
            );
            void ready
              .then(() => animate())
              .catch(() => {
                /* The approved static SVG remains usable. */
              });
          };
          const enter = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            hovered = true;
            update();
          };
          const leave = () => {
            hovered = false;
            update();
          };
          const focus = () => {
            focused = true;
            update();
          };
          const blur = () => {
            focused = false;
            update();
          };
          root.addEventListener("pointerenter", enter);
          root.addEventListener("pointerleave", leave);
          root.addEventListener("focus", focus);
          root.addEventListener("blur", blur);
          return () => {
            disposed = true;
            tween?.kill();
            path.setAttribute("d", shopBlob.normal);
            root.removeEventListener("pointerenter", enter);
            root.removeEventListener("pointerleave", leave);
            root.removeEventListener("focus", focus);
            root.removeEventListener("blur", blur);
          };
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref },
  );
}
