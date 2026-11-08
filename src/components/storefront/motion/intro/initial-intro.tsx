"use client";

import { useRef } from "react";
import { storefrontAssets } from "@/config/storefront/assets";
import {
  initialIntroMarkup as design,
  initialIntroViewport as viewport,
} from "@/lib/motion/intro-config";
import { transitionWavePath } from "@/lib/motion/transition-config";
import { useInitialIntro } from "./use-initial-intro";
import styles from "./initial-intro.module.css";

/** One loader per document, shared by both storefront routes. Parsing-time CSS opts it in. */
export function InitialIntro() {
  const root = useRef<HTMLDivElement>(null);
  useInitialIntro(root);
  return (
    <div
      ref={root}
      className={styles.intro}
      data-initial-intro
      role="status"
      aria-label="Loading Cane"
    >
      {[styles.gold, styles.sunshine, styles.green].map((color, index) => (
        <svg
          key={color}
          className={styles.curtain}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className={color}
            data-intro-curtain={index}
            d={transitionWavePath({ left: 101, right: 101, center: 101 }, "top")}
          />
        </svg>
      ))}
      <div className={styles.stage} data-intro-stage aria-hidden="true">
        <div className={styles.design} data-intro-design>
          {/* HTML wrappers let each vector composite independently during source motion. */}
          <div
            className={styles.composition}
            style={{
              transform: `scale(${viewport.compositionScale})`,
              transformOrigin: `${viewport.originX}px ${viewport.originY}px`,
            }}
          >
            <div
              className={styles.cluster}
              data-intro-node={design.cluster.id}
              style={{ width: design.cluster.width, height: design.cluster.height }}
            >
              <div className={styles.hop} data-intro-hop>
                {design.products.map((product) => (
                  <div
                    key={product.id}
                    className={styles.product}
                    data-intro-node={product.id}
                    data-intro-product={product.id}
                    style={{ width: product.width, height: product.height }}
                  >
                    <div className={styles.contact} data-intro-contact={product.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        data-intro-vector={product.id}
                        alt=""
                        width={product.width}
                        height={product.height}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <svg
            className={styles.captions}
            width={design.width}
            height={design.height}
            viewBox={`0 0 ${design.width} ${design.height}`}
          >
            <g data-intro-node={design.status.id} className={styles.label}>
              {design.captions.map((caption) => (
                <g key={caption.id} data-intro-node={caption.id} opacity="0">
                  <text
                    x={caption.width / 2}
                    y="0"
                    textAnchor="middle"
                    dominantBaseline="hanging"
                    fontSize={caption.fontSize}
                    letterSpacing={`${caption.letterSpacing}em`}
                  >
                    {caption.text}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </div>
      <div
        className={styles.progress}
        data-intro-progress
        role="progressbar"
        aria-label="Loading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={storefrontAssets.intro.progress.track.src} alt="" width={1536} height={16} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={storefrontAssets.intro.progress.fill.src}
          alt=""
          width={1536}
          height={16}
          data-intro-progress-fill
        />
      </div>
    </div>
  );
}
