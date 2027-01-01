import source from "./intro-keyframes.json";
import { initialIntroTiming, type IntroDesign, type IntroFrame } from "./intro-config";
import { getIntroFirstLanding } from "./intro-viewport";

// Shorten the gaps between throws without flattening their individual impacts.
// Each product and all its contact poses must share the same clock.
function retimeProduct(product: IntroDesign["products"][number]) {
  const y = product.tracks.y!;
  const start = y[y.findIndex((key) => key[1] > y[0][1] + 0.001) - 1]?.[0] ?? 0;
  const hit = getIntroFirstLanding(y).time;
  const launch = start * 0.89;
  const arrival = hit * 0.94 + 0.064;
  const settled = initialIntroTiming.sourceSettled;
  const retime = (time: number) => {
    if (time <= start) return time * 0.89;
    if (time <= hit) return launch + (arrival - launch) * ((time - start) / (hit - start));
    if (time < settled) return arrival + (settled - arrival) * ((time - hit) / (settled - hit));
    return time;
  };
  const frame = (node: IntroFrame) => ({
    ...node,
    tracks: Object.fromEntries(
      Object.entries(node.tracks).map(([name, track]) => [
        name,
        track.map(([time, ...pose]) => [retime(time), ...pose]),
      ]),
    ),
  });
  return { ...frame(product), states: product.states.map(frame) };
}

/** Only retime the animation once, in the opt-in player chunk. */
const design = source as unknown as IntroDesign;
export const initialIntroDesign = { ...design, products: design.products.map(retimeProduct) };
