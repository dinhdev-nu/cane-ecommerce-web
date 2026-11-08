import Link from "next/link";
import { storefrontAssets as a } from "@/config/storefront/assets";
import { ResponsiveArtwork } from "@/components/storefront/ui/responsive-artwork";
import { RollingLabel } from "@/components/storefront/ui/rolling-label";
import { NotFoundMotion } from "./not-found-motion";
import styles from "./storefront-not-found.module.css";

// Cane-404 (772:2636), using all four floating footer ingredients by request.
export function StorefrontNotFound() {
  return (
    <NotFoundMotion>
      <div className={styles.scene}>
        <div className={styles.content}>
          <span className={styles.kicker}>UH-OH</span>
          <h1
            className={styles.heading}
            data-motion="chars"
            data-motion-origin="50% 90%"
            data-motion-variant="random"
            data-motion-start="top 92%"
            aria-label="404 — Page not found"
          >
            404
          </h1>
          <p
            className={styles.copy}
            data-motion="lines"
            data-motion-delay="0.4"
            aria-label="Looks like you took a wrong turn. Nothing sweet here :) Head back and taste some real Cane goodness!"
          >
            LOOKS LIKE YOU TOOK A WRONG TURN.
            <br />
            NOTHING SWEET HERE :) HEAD BACK AND
            <br />
            TASTE SOME REAL CANE GOODNESS!
          </p>
          <nav className={styles.actions} aria-label="Find your way back">
            <Link className={styles.primary} href="/" data-roll-trigger>
              <RollingLabel>BACK HOME</RollingLabel>
            </Link>
            <Link href="/products" data-roll-trigger>
              <RollingLabel>VIEW PRODUCTS</RollingLabel>
            </Link>
            <Link href="/contact" data-roll-trigger>
              <RollingLabel>CONTACT</RollingLabel>
            </Link>
          </nav>
        </div>
      </div>
      <div className={styles.artwork} aria-hidden="true">
        <span className={styles.cup} data-not-found-flight>
          <ResponsiveArtwork
            asset={a.products["cane-juice-cup"].cutout}
            sizes="(min-width: 64.0625rem) 10vw, 17vw"
            eager
          />
        </span>
        <span className={styles.syrup} data-not-found-flight>
          <ResponsiveArtwork
            asset={a.products["cane-syrup"].cutout}
            sizes="(min-width: 64.0625rem) 8vw, 17vw"
            eager
          />
        </span>
        <span className={styles.sugar} data-not-found-flight>
          <ResponsiveArtwork
            asset={a.images["sugar-cubes-and-leaves"]}
            sizes="(min-width: 64.0625rem) 11vw, 22vw"
            eager
          />
        </span>
        <span className={styles.cane} data-not-found-flight>
          <ResponsiveArtwork
            asset={a.images["peeled-cane-segments-gen-from-reference"]}
            sizes="(min-width: 48.0625rem) 12vw, 24vw"
            eager
          />
        </span>
      </div>
    </NotFoundMotion>
  );
}
