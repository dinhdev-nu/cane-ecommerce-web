import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import { DesignText } from "@/components/storefront/ui/design-text";
import type { JourneyDestination } from "./journey-destinations";

export function JourneyStop({
  destination,
}: {
  destination: JourneyDestination;
}) {
  const { name, place, product, desktop: d } = destination;
  return (
    <>
      <Artwork asset={place} box={d.place} />
      <Artwork asset={product} box={d.product} fit={d.productFit} />
      {d.extra ? <Artwork asset={d.extra.asset} box={d.extra.box} /> : null}
      <DesignShape
        box={d.badge}
        matrix={d.badgeMatrix}
        color="#ffffff"
        radius={16.15}
      />
      <DesignText
        box={d.label}
        matrix={d.labelMatrix}
        font="barlow"
        size={41.65}
        lineHeight={45.9}
        weight={800}
        color="#064d31"
        align="left"
        as="h3"
      >
        {name}
      </DesignText>
    </>
  );
}
