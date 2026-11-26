import Image from "next/image";
import { storefrontBrand } from "@/config/storefront/site";
import { storefrontAssets } from "@/config/storefront/assets";
import { ShopSupport } from "@/features/storefront/shop/components/shop-support";

export function FooterSocialLinks({ className }: { className: string }) {
  return (
    <div className={className} data-footer-social>
      <span data-motion="lines">FOLLOW US</span>
      {(["instagram", "facebook", "youtube"] as const).map((name) => {
        const href = storefrontBrand.socialProfiles[name];
        return href ? (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            <Image src={storefrontAssets.icons[name].src} alt={name} width={48} height={48} />
          </a>
        ) : (
          <span key={name} aria-label={`${name} profile has not been confirmed`}>
            <Image src={storefrontAssets.icons[name].src} alt="" width={48} height={48} />
          </span>
        );
      })}
      <ShopSupport zaloIconOnly />
    </div>
  );
}
