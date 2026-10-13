"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { storefrontAssets } from "@/config/storefront/assets";
import { useCartActions } from "../../cart/cart-provider";
import type { ProductId } from "../types";
import styles from "./product-card.module.css";

gsap.registerPlugin(useGSAP);

export function AddToCartButton({ id, name }: { id: ProductId; name: string }) {
  const { addItem } = useCartActions();
  const button = useRef<HTMLButtonElement>(null);
  const pulse = useRef<(() => void) | null>(null);

  useGSAP(
    () => {
      const card = button.current?.closest<HTMLElement>("[data-product-card]");
      if (!card) return;
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        (_context, contextSafe) => {
          if (!contextSafe) return;
          let tween: gsap.core.Tween | null = null;
          const play = contextSafe(() => {
            tween?.kill();
            tween = gsap.fromTo(
              card,
              { scale: 1 },
              {
                scale: 1.05,
                duration: 0.2,
                repeat: 1,
                yoyo: true,
                ease: "back.out(2)",
                clearProps: "transform",
              },
            );
          });
          pulse.current = () => play();
          return () => {
            tween?.kill();
            pulse.current = null;
          };
        },
        button,
      );
      return () => media.revert();
    },
    { scope: button },
  );

  return (
    <button
      ref={button}
      type="button"
      className={styles.add}
      aria-label={`Add ${name} to cart`}
      onClick={() => {
        addItem(id);
        pulse.current?.();
      }}
    >
      <Image
        src={storefrontAssets.icons.plus.src}
        width={31}
        height={31}
        alt=""
      />
    </button>
  );
}
