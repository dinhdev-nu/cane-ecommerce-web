"use client";

import { useId, useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { wavePaths, type WaveSource } from "@/lib/motion/wave-paths";
import { storefrontMotionMedia } from "@/lib/motion/media";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Curve controls move; endpoints and the solid joined edge remain fixed. */
function wavePose(path: string, phase: number, background: boolean) {
  let index = 0;
  return path.replace(/C([^CLMZ]+)/g, (_command, coordinates: string) => {
    const values = coordinates.trim().split(/[ ,]+/).map(Number);
    for (let point = 0; point + 5 < values.length; point += 6) {
      if (background && values[point + 5] > 300) continue;
      values[point + 1] += Math.sin(index + phase) * 24;
      values[point + 3] += Math.cos(index + phase) * 24;
      index++;
    }
    return `C${values.join(" ")}`;
  });
}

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
  const gradientId = useId().replace(/:/g, "");
  const config = wavePaths[src];
  const dimensions = config.viewBox.split(" ").map(Number);
  // Some exports include empty bounds below the fill. Keep the actual joined edge fixed.
  const joinOrigin =
    "joinY" in config
      ? `${((config.joinY - dimensions[1]) / dimensions[3]) * 100}%`
      : config.origin === "bottom"
        ? "100%"
        : "0%";
  useGSAP(
    () => {
      const svg = ref.current;
      const path = svg?.querySelector("path");
      if (!svg || !path) return;
      const media = gsap.matchMedia();
      media.add(storefrontMotionMedia, (context) => {
        if (!context.conditions?.motion || !svg.getClientRects().length) return;
        const timeline = gsap.timeline({
          repeat: -1,
          yoyo: true,
          defaults: { ease: "sine.inOut" },
        });
        timeline.to(path, {
          attr: { d: wavePose(config.path, 1, !config.stretch) },
          duration: 1.8,
        });
        timeline.to(path, {
          attr: { d: wavePose(config.path, 3, !config.stretch) },
          duration: 2.2,
        });
        let visible = false;
        const visibility = () => {
          if (visible && !document.hidden) timeline.resume();
          else timeline.pause();
        };
        timeline.pause();
        const intersection = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          visibility();
        });
        intersection.observe(svg);
        document.addEventListener("visibilitychange", visibility);
        if (config.stretch)
          gsap.to(svg, {
            scaleY: context.conditions?.compact ? 1.2 : 1.5,
            transformOrigin: `50% ${joinOrigin}`,
            ease: "none",
            scrollTrigger: {
              trigger: svg.closest("section"),
              start: "top 90%",
              end: "bottom 10%",
              scrub: context.conditions?.compact ? 0.5 : 1,
            },
          });
        return () => {
          intersection.disconnect();
          document.removeEventListener("visibilitychange", visibility);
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
      style={style}
      preserveAspectRatio="none"
    >
      {config.fill === "gradient" && (
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#1b5b35" />
            <stop offset=".14" stopColor="#005836" />
            <stop offset="1" stopColor="#005634" />
          </linearGradient>
        </defs>
      )}
      <g transform={`translate(${config.offsetX} ${config.offsetY})`}>
        <path
          d={config.path}
          fill={
            config.fill === "gradient" ? `url(#${gradientId})` : config.fill
          }
        />
      </g>
    </svg>
  );
}
