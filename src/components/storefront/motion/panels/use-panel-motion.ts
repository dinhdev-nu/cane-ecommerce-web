"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { panelMotionPresets, type PanelMotionVariant } from "@/lib/motion/panel-presets";
import { animatePanelContent } from "./panel-content-motion";

gsap.registerPlugin(useGSAP);
type PanelController = { setOpen: (open: boolean) => void };

/** One owned tween at a time; interrupts continue from the current transform. */
export function usePanelMotion(
  ref: RefObject<HTMLDialogElement | null>,
  open: boolean,
  variant: PanelMotionVariant,
  onExited: () => void,
) {
  const controller = useRef<PanelController | null>(null);
  const latest = useRef({ open, onExited });
  useLayoutEffect(() => {
    latest.current = { open, onExited };
  }, [open, onExited]);
  const finishExit = useCallback(() => {
    if (latest.current.open) return;
    ref.current?.close();
    latest.current.onExited();
  }, [ref]);
  useGSAP(
    () => {
      const dialog = ref.current;
      if (!dialog) return;
      const preset = panelMotionPresets[variant];
      const media = gsap.matchMedia();
      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (context, contextSafe) => {
          if (!contextSafe) return;
          const originalStyle = dialog.getAttribute("style");
          const reduced = Boolean(context.conditions?.reduced);
          const hidden = { opacity: 0, scale: preset.scale, y: preset.y };
          const visible = { opacity: 1, scale: 1, y: 0 };
          gsap.set(dialog, { transformOrigin: preset.origin });
          let tween: gsap.core.Tween | null = null;
          let stopContent: (() => void) | undefined;
          // Keep one owned tween, without appending every open/close to the
          // long-lived media context. Cleanup restores this controller's pose.
          const setOpen = contextSafe((nextOpen: boolean) =>
            context.ignore(() => {
              tween?.kill();
              if (nextOpen) {
                dialog.inert = false;
                const entering = !dialog.open;
                if (entering) {
                  gsap.set(dialog, reduced ? visible : hidden);
                  dialog.show();
                }
                if (!reduced && variant !== "menu" && !stopContent) {
                  stopContent = animatePanelContent(dialog);
                }
                if (reduced) gsap.set(dialog, visible);
                else
                  tween = gsap.to(dialog, {
                    ...visible,
                    duration: preset.enter,
                    delay: entering ? preset.delay : 0,
                    ease: preset.enterEase,
                  });
              } else {
                stopContent?.();
                stopContent = undefined;
                // Route cleanup can already have closed the native dialog.
                if (!dialog.open) return;
                dialog.inert = true;
                if (reduced) finishExit();
                else
                  tween = gsap.to(dialog, {
                    ...hidden,
                    duration: preset.exit,
                    ease: preset.exitEase,
                    onComplete: finishExit,
                  });
              }
            }),
          );
          const target: PanelController = {
            setOpen: (nextOpen) => setOpen(nextOpen),
          };
          controller.current = target;
          target.setOpen(latest.current.open);
          return () => {
            tween?.kill();
            stopContent?.();
            if (originalStyle === null) dialog.removeAttribute("style");
            else dialog.setAttribute("style", originalStyle);
            if (controller.current === target) controller.current = null;
          };
        },
        ref,
      );
      return () => media.revert();
    },
    { scope: ref, dependencies: [variant], revertOnUpdate: true },
  );
  useLayoutEffect(() => {
    controller.current?.setOpen(open);
  }, [open]);
}
