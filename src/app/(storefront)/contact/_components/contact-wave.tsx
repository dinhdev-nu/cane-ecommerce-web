"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { storefrontMotionMedia } from "@/lib/motion/media";
import styles from "./contact-hero.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ContactWave({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const wave = ref.current;
    if (!wave) return;
    const media = gsap.matchMedia();
    media.add(storefrontMotionMedia.motion, () => {
      gsap.to(wave, {
        scaleY: 1.12,
        transformOrigin: "50% 0%",
        ease: "none",
        scrollTrigger: { trigger: wave.parentElement, start: "top top", end: "bottom top", scrub: 1 },
      });
    });
    return () => media.revert();
  }, { scope: ref });

  return (
    <div ref={ref} className={styles.wave} aria-hidden="true">
      {/* Use the original exported SVG; preserve its author-defined clipping and contour. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={1521} height={790} alt="" />
    </div>
  );
}
