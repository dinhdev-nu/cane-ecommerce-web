import { Artwork } from "@/components/storefront/ui/artwork";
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
const relativeTo = (box: DesignBox, parent: DesignBox): DesignBox => [
  box[0] - parent[0],
  box[1] - parent[1],
  box[2],
  box[3],
];
// Preserve label/flight anchors; products keep their original baseline as they shrink.
const resized = (box: DesignBox, scale: number, bottom = false): DesignBox => [
  box[0] + (box[2] * (1 - scale)) / 2,
  box[1] + box[3] * (1 - scale) * (bottom ? 1 : 0.5),
  box[2] * scale,
  box[3] * scale,
];

export function JourneyStop({ destination }: { destination: JourneyDestination }) {
  const { name, place, product, desktop: d } = destination;
  const pictures = bounds([d.place, d.product, ...(d.extra ? [d.extra.box] : [])]);
  const label = bounds([d.badge, d.label]);
  const stop = bounds([pictures, label]);
  const productBox = resized(d.product, 0.6, true);
  const productDx = (d.place[0] + d.place[2] / 2 - productBox[0] - productBox[2] / 2) * 0.12;
  const productDy = (d.place[1] + d.place[3] / 2 - productBox[1] - productBox[3] / 2) * 0.12;
  // Keep the Huế product and sugar bowl together as they move toward the landmark.
  const nearPlace = (box: DesignBox): DesignBox => [
    box[0] + productDx,
    box[1] + productDy,
    box[2],
    box[3],
  ];
  return (
    <div
      style={positionStyle(stop)}
      data-journey-stop
      data-journey-anchor-x={d.place[0] + d.place[2] / 2}
      data-journey-anchor-y={d.place[1] + d.place[3] / 2}
    >
      <div data-journey-group style={positionStyle(relativeTo(pictures, stop))}>
        <Artwork asset={place} box={relativeTo(resized(d.place, 0.9), pictures)} />
        <Artwork
          asset={product}
          box={relativeTo(nearPlace(productBox), pictures)}
          fit={d.productFit}
        />
        {d.extra ? (
          <Artwork
            asset={d.extra.asset}
            box={relativeTo(nearPlace(resized(d.extra.box, 0.6, true)), pictures)}
          />
        ) : null}
      </div>
      <div data-journey-label style={positionStyle(relativeTo(label, stop))}>
        <DesignText
          box={relativeTo(d.label, label)}
          matrix={d.labelMatrix}
          font="modak"
          size={27.4}
          lineHeight="0.9"
          color="#064d31"
          outline="#ffffff"
          outlineWidth="5px"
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
