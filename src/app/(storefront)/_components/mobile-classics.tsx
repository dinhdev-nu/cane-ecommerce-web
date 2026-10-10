import { ShopLink } from "@/components/storefront/ui/shop-link";
import { MobileStory } from "@/components/storefront/ui/mobile-story";
import { ClassicsCarousel } from "./classics-carousel";
export function MobileClassics() {
  return (
    <MobileStory kicker="OUR CLASSICS" title={"FRESH · JUICY\nPURE CANE"}>
      <p>
        Freshly pressed cane juice, golden syrup, tea and naturally sweet treats
        — made for everyday refreshment.
      </p>
      <ShopLink />
      <ClassicsCarousel />
    </MobileStory>
  );
}
