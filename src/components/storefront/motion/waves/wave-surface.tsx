"use client";

import { useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { wavePaths, type WaveSource } from "@/lib/motion/wave-paths";
import { storefrontMotionMedia } from "@/lib/motion/media";
import { createWaveContour, createWavePose } from "@/lib/motion/wave-contour";
import { waveScrollSettings } from "@/lib/motion/wave-scroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function WaveSurface({
  src,
  className,
  style,
}: {
  src: WaveSource;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const config = wavePaths[src];
  const dimensions = config.viewBox.split(" ").map(Number);
  // Some exports include empty bounds below the fill. Keep the actual joined edge fixed.
  const joinY =
    "joinY" in config
      ? config.joinY
      : config.origin === "bottom"
        ? dimensions[1] + dimensions[3]
        : dimensions[1];
  useGSAP(
    () => {
      const svg = ref.current;
      const path = svg?.querySelector("path");
      const surface = svg?.querySelector<SVGGElement>("[data-wave-stretch]");
      if (!svg || !path || !surface) return;
      const media = gsap.matchMedia();
      media.add({ ...storefrontMotionMedia, mobile: "(width < 48rem)" }, (context) => {
        if (!context.conditions?.motion || !svg.getClientRects().length) return;
        const mobile = Boolean(context.conditions.mobile);
        const pose = createWavePose();
        // Desktop needs less idle droop as well as less scroll stretch.
        const amplitude = (Math.min(dimensions[3], 300) / 300) * (mobile ? 1 : 0.65);
        const render = createWaveContour(config.path, dimensions[2], amplitude);
        const draw = () => path.setAttribute("d", render(pose));
        const bottom = config.origin === "bottom";
        const timeline = gsap.timeline({
          repeat: -1,
          yoyo: true,
          paused: true,
          defaults: { ease: "sine.inOut" },
          onUpdate: draw,
        });
        timeline.to(
          pose,
          { left: 20, leftControl: bottom ? 20 : -20, leftJoint: bottom ? -10 : 20, duration: 1 },
          0,
        );
        timeline.to(pose, { middleControl: bottom ? 20 : -20, rightJoint: 23, duration: 2 }, 0.3);
        // These two authored contours meet the upper edge near Y=0. Drift
        // inward there so a moving endpoint cannot cross the solid joined edge.
        timeline.to(
          pose,
          {
            rightControl: 25,
            right: "rightDrift" in config ? config.rightDrift : bottom ? -5 : -25,
            duration: 1.8,
          },
          0.6,
        );
        let visible = false;
        const visibility = () => {
          if (visible && !document.hidden) timeline.resume();
          else timeline.pause();
        };
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          visibility();
        });
        intersection.observe(svg);
        document.addEventListener("visibilitychange", visibility);
        const scroll = waveScrollSettings(bottom, mobile);
        // Animate an inner surface: the SVG remains an unscaled, stable trigger
        // during refresh. The actual solid joined edge is the fixed origin.
        const stretch = { scale: 1 };
        const drawStretch = () =>
          surface.setAttribute(
            "transform",
            `matrix(1 0 0 ${stretch.scale} 0 ${joinY * (1 - stretch.scale)})`,
          );
        gsap.fromTo(
          stretch,
          { scale: 1 },
          {
            scale: scroll.scale,
            ease: "power1.out",
            // Explicit local SVG coordinates avoid bbox-dependent origins when
            // a contour morphs or its exported viewBox starts outside zero.
            onUpdate: drawStretch,
            scrollTrigger: {
              trigger: svg,
              start: scroll.start,
              end: scroll.end,
              scrub: scroll.scrub,
              invalidateOnRefresh: true,
              // Refresh may seek with callbacks suppressed; paint the final pose.
              onRefresh: drawStretch,
            },
          },
        );
        return () => {
          intersection.disconnect();
          document.removeEventListener("visibilitychange", visibility);
          path.setAttribute("d", config.path);
          surface.removeAttribute("transform");
        };
      });
      return () => media.revert();
    },
    { scope: ref, dependencies: [src], revertOnUpdate: true },
  );
  return (
    <svg
      ref={ref}
      data-wave={src}
      aria-hidden="true"
      viewBox={config.viewBox}
      width={dimensions[2]}
      height={dimensions[3]}
      className={className}
      style={{ overflow: "visible", ...style }}
      preserveAspectRatio="none"
    >
      <g data-wave-stretch>
        <g transform={`translate(${config.offsetX} ${config.offsetY})`}>
          <path d={config.path} fill={config.fill} />
        </g>
      </g>
    </svg>
  );
}
