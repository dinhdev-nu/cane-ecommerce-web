"use client";

import { useRef } from "react";
import { storefrontAssets } from "@/config/storefront/assets";
import { initialIntroDesign as design } from "@/lib/motion/intro-config";
import { transitionWavePath } from "@/lib/motion/transition-config";
import { useInitialIntro } from "./use-initial-intro";
import styles from "./initial-intro.module.css";

/** One loader per document, shared by both storefront routes. Parsing-time CSS opts it in. */
export function InitialIntro() {
  const root = useRef<HTMLDivElement>(null);
  useInitialIntro(root);
  return (
    <div ref={root} className={styles.intro} data-initial-intro role="status" aria-label="Loading Cane">
      {[styles.gold, styles.sunshine, styles.green].map((color, index) => (
        <svg key={color} className={styles.curtain} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={color} data-intro-curtain={index} d={transitionWavePath({ left: 101, right: 101, center: 101 }, "top")} />
        </svg>
      ))}
      <svg className={styles.stage} viewBox={`0 0 ${design.width} ${design.height}`} aria-hidden="true">
        <defs><clipPath id="cane-intro-frame"><rect width={design.width} height={design.height} /></clipPath></defs>
        {/* Scale around the composition center; retain all source coordinates and pivots. */}
        <g transform="translate(768 244.64) scale(0.85) translate(-768 -244.64)" clipPath="url(#cane-intro-frame)">
          <g data-intro-node={design.cluster.id}>
            {design.confetti.map(item => (
              <g key={item.id} data-intro-node={item.id} opacity="0">
                <ellipse cx={item.width / 2} cy={item.height / 2} rx={item.width / 2} ry={item.height / 2} fill={item.color} />
              </g>
            ))}
            {design.products.map(product => (
              <g key={product.id} data-intro-node={product.id} data-intro-product={product.id} opacity="0">
                {product.states.map(state => (
                  <g key={state.id} data-intro-node={state.id} opacity="0">
                    <image data-intro-asset={state.asset} width={state.width} height={state.height} />
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
        <g data-intro-node={design.status.id} className={styles.label}>
          {design.captions.map(caption => (
            <g key={caption.id} data-intro-node={caption.id} opacity="0">
              <text x={caption.width / 2} y="0" textAnchor="middle" dominantBaseline="hanging"
                fontSize={caption.fontSize} letterSpacing={`${caption.letterSpacing}em`}>{caption.text}</text>
            </g>
          ))}
        </g>
      </svg>
      <div className={styles.progress} data-intro-progress role="progressbar" aria-label="Loading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={storefrontAssets.intro.progress.track.src} alt="" width={1536} height={16} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={storefrontAssets.intro.progress.fill.src} alt="" width={1536} height={16} data-intro-progress-fill />
      </div>
    </div>
  );
}
