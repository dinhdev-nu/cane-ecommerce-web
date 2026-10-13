import { Artwork } from "@/components/storefront/ui/artwork";
import { DesignShape } from "@/components/storefront/ui/design-shape";
import { DesignText } from "@/components/storefront/ui/design-text";
import { positionStyle, type DesignBox } from "@/components/storefront/ui/artboard";
import type { JourneyDestination } from "./journey-destinations";

const bounds = (boxes: readonly DesignBox[]): DesignBox => {
  const x = Math.min(...boxes.map((box) => box[0]));
  const y = Math.min(...boxes.map((box) => box[1]));
  return [
    x,
    y,
    Math.max(...boxes.map((box) => box[0] + box[2])) - x,
    Math.max(...boxes.map((box) => box[1] + box[3])) - y,
  ];
};
const relativeTo = (box: DesignBox, parent: DesignBox): DesignBox =>
  [box[0] - parent[0], box[1] - parent[1], box[2], box[3]];

export function JourneyStop({
  destination,
}: {
  destination: JourneyDestination;
}) {
  const { name, place, product, desktop: d } = destination;
  const pictures = bounds([d.place, d.product, ...(d.extra ? [d.extra.box] : [])]);
  const label = bounds([d.badge, d.label]);
  const stop = bounds([pictures, label]);
  return (
    <div
      style={positionStyle(stop)}
      data-journey-stop
      data-journey-anchor-x={d.place[0] + d.place[2] / 2}
      data-journey-anchor-y={d.place[1] + d.place[3] / 2}
    >
      <div data-journey-group style={positionStyle(relativeTo(pictures, stop))}>
        <Artwork asset={place} box={relativeTo(d.place, pictures)} />
        <Artwork asset={product} box={relativeTo(d.product, pictures)} fit={d.productFit} />
        {d.extra ? <Artwork asset={d.extra.asset} box={relativeTo(d.extra.box, pictures)} /> : null}
      </div>
      <div data-journey-label style={positionStyle(relativeTo(label, stop))}>
        <DesignShape
          box={relativeTo(d.badge, label)}
          matrix={d.badgeMatrix}
          color="#ffffff"
          radius={16.15}
        />
        <DesignText
          box={relativeTo(d.label, label)}
          matrix={d.labelMatrix}
          font="barlow"
          size={41.65}
          lineHeight={45.9}
          weight={800}
          color="#064d31"
          align="left"
          as="h3"
          motion="none"
        >
          {name}
        </DesignText>
      </div>
    </div>
  );
}
