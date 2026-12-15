"use client";
import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { storefrontAssets } from "@/config/storefront/assets";
import { useLocale } from "@/components/storefront/locale";
import { useCartActions } from "../../cart/cart-provider";
import { catalogCopy } from "../catalog-copy";
import type { ProductId } from "../types";
import styles from "./product-card.module.css";

gsap.registerPlugin(useGSAP);

export function AddToCartButton({ id, name }: { id: ProductId; name: string }) {
  const copy = catalogCopy[useLocale()];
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
        (context, contextSafe) => {
          if (!contextSafe) return;
          let tween: gsap.core.Tween | null = null;
          const play = contextSafe(() =>
            context.ignore(() => {
              tween?.kill();
              tween = gsap.to(card, {
                keyframes: [
                  { scale: 1.03, duration: 0.12, ease: "sine.out" },
                  { scale: 1, duration: 0.16, ease: "sine.inOut" },
                ],
                onComplete: () => {
                  gsap.set(card, { clearProps: "transform" });
                  tween = null;
                },
              });
            }),
          );
          pulse.current = () => play();
          return () => {
            if (tween) {
              tween.kill();
              gsap.set(card, { scale: 1, clearProps: "transform" });
            }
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
      aria-label={copy.addToCart(name)}
      onPointerDown={(event) => {
        // Keep tap feedback independent of the keyboard focus styles.
        if (event.pointerType === "touch") event.preventDefault();
      }}
      onClick={() => {
        addItem(id);
        pulse.current?.();
      }}
    >
      <Image src={storefrontAssets.icons.plus.src} width={31} height={31} alt="" />
    </button>
  );
}
