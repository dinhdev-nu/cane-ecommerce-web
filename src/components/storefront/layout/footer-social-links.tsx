import type { Locale } from "@/lib/storefront-locale";
import { shellCopy } from "@/components/storefront/shell-copy";
import Image from "next/image";
import { storefrontBrand } from "@/config/storefront/site";
import { storefrontAssets } from "@/config/storefront/assets";
import { ShopSupport } from "@/features/storefront/shop/components/shop-support";

export function FooterSocialLinks({ className, locale }: { className: string; locale: Locale }) {
  const copy = shellCopy[locale].footer;
  return (
    <div className={className} data-footer-social>
      <span data-motion="lines" data-motion-start="bottom bottom">
        {copy.followUs}
      </span>
      {(["instagram", "facebook", "youtube"] as const).map((name) => {
        const href = storefrontBrand.socialProfiles[name];
        return href ? (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            <Image src={storefrontAssets.icons[name].src} alt={name} width={48} height={48} />
          </a>
        ) : (
          <span key={name} aria-label={copy.unconfirmedProfile(name)}>
            <Image src={storefrontAssets.icons[name].src} alt="" width={48} height={48} />
          </span>
        );
      })}
      <ShopSupport zaloIconOnly />
    </div>
  );
}
