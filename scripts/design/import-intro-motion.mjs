// Usage: node scripts/design/import-intro-motion.mjs source.fig [openfig-core module URL] [reference PNG directory]
// The optional parser lives outside the application dependencies and bundle.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getIntroMarkup } from "./intro-markup.mjs";

const input = process.argv[2];
if (!input) throw Error("Pass the Figma local copy as the first argument.");
const { parseFig, nodeId } = await import(process.argv[3] || "openfig-core");
const bytes = fs.readFileSync(input);
const doc = parseFig(new Uint8Array(bytes));
const children = (id) => doc.childrenMap.get(id) ?? [];
const rootId = "584:2612";
const easings = ["linear", "hold"];
const easingIndex = (data) => {
  if (!data || data.easingType === "LINEAR") return 0;
  if (data.easingType === "HOLD") return 1;
  if (data.easingType !== "CUSTOM_CUBIC") throw Error("Unsupported easing: " + data.easingType);
  const b = data.easingValue.bezierEasing;
  const value = [b.p1x, b.p1y, b.p2x, b.p2y];
  const index = easings.findIndex((e) => JSON.stringify(e) === JSON.stringify(value));
  return index < 0 ? easings.push(value) - 1 : index;
};
const fieldNames = {
  OPACITY: "opacity",
  MOTION_TRANSLATION_X: "x",
  MOTION_TRANSLATION_Y: "y",
  MOTION_ROTATION: "rotation",
  MOTION_SCALE_X: "scaleX",
  MOTION_SCALE_Y: "scaleY",
};
function tracks(node) {
  const result = {};
  for (const entry of node.parameterConsumptionMap?.entries ?? []) {
    const args = entry.variableData?.value?.expressionValue?.expressionArguments;
    const id =
      args?.[1]?.value?.keyframeTrackParameterValue?.parameters?.[0]?.value?.manual?.keyframeTrackId
        ?.guid;
    if (!id) throw Error("Unsupported track binding on " + nodeId(node));
    const keys = children(`${id.sessionID}:${id.localID}`)
      .filter((k) => k.type === "KEYFRAME")
      .sort((a, b) => Number(a.timelinePosition ?? 0) - Number(b.timelinePosition ?? 0));
    const convert = (getValue) =>
      keys.map((k) => [
        Number(k.timelinePosition ?? 0) / 1e6,
        getValue(k.keyframeValue.value),
        easingIndex(k.easingData),
      ]);
    if (entry.variableField === "MOTION_SCALE_XY") {
      result.scaleX = convert((v) => v.vectorValue.x);
      result.scaleY = convert((v) => v.vectorValue.y);
    } else {
      const field = fieldNames[entry.variableField];
      if (!field) throw Error("Unsupported animated field " + entry.variableField);
      result[field] = convert((v) => v.floatValue / (field === "opacity" ? 100 : 1));
    }
  }
  return result;
}
function frame(node) {
  const t = node.transform;
  return {
    id: nodeId(node),
    width: node.size.x,
    height: node.size.y,
    matrix: [t.m00, t.m10, t.m01, t.m11, t.m02, t.m12],
    tracks: tracks(node),
  };
}
// Runtime uses the existing product SVGs. Optional source bitmaps are QA references only.
const referenceDirectory = process.argv[4] && path.resolve(process.argv[4]);
if (referenceDirectory) {
  const repository = path.resolve(".");
  const relative = path.relative(repository, referenceDirectory);
  const outside =
    relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative);
  if (!outside) throw Error("Keep reference PNGs outside the repository.");
  fs.mkdirSync(referenceDirectory, { recursive: true });
}
const productsRoot = doc.nodeMap.get("584:2947");
const products = children("584:2947")
  .filter((n) => /Drop \d+/.test(n.name))
  .map((product) => ({
    ...frame(product),
    name: product.name,
    states: children(nodeId(product))
      .filter(
        (n) =>
          n.visible !== false &&
          n.name.startsWith("Contact flex") &&
          tracks(n).opacity.some((k) => k[1] > 0),
      )
      .map((state) => {
        const contact = frame(state);
        if (contact.tracks.opacity.some((key) => easings[key[2]] !== "hold"))
          throw Error("Contact pose visibility must use HOLD: " + nodeId(state));
        if (referenceDirectory) {
          const paint = state.fillPaints.find((p) => p.type === "IMAGE" && p.visible !== false);
          if (!paint || paint.imageScaleMode !== "STRETCH")
            throw Error("Unsupported jelly image " + nodeId(state));
          const hash = Buffer.from(Object.values(paint.image.hash)).toString("hex");
          const image = doc.images.get(hash);
          if (
            !image ||
            !Buffer.from(image)
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
          )
            throw Error("Missing PNG source " + hash);
          fs.writeFileSync(
            path.join(referenceDirectory, "jelly-" + nodeId(state).replace(":", "-") + ".png"),
            image,
          );
        }
        return contact;
      }),
  }));
const captions = children("584:3686")
  .filter((n) => n.type === "TEXT")
  .map((node) => ({
    ...frame(node),
    text: node.textData.characters,
    fontSize: node.fontSize,
    letterSpacing: node.letterSpacing.value / 100,
  }));
const source = {
  fileKey: "qXI0HYHbujoHSgxUrLTLq0",
  nodeId: rootId,
  sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
};
const result = {
  source,
  width: doc.nodeMap.get(rootId).size.x,
  height: doc.nodeMap.get(rootId).size.y,
  duration: Number(doc.nodeMap.get(rootId).timelineDuration) / 1e6,
  exit: 3.12,
  easings,
  cluster: frame(productsRoot),
  products,
  status: frame(doc.nodeMap.get("584:3686")),
  captions,
  progress: frame(doc.nodeMap.get("584:3695")),
  fill: frame(doc.nodeMap.get("584:3697")),
};
fs.writeFileSync("src/lib/motion/intro-keyframes.json", JSON.stringify(result) + "\n");
fs.writeFileSync("src/lib/motion/intro-markup.json", JSON.stringify(getIntroMarkup(result)) + "\n");
console.log(
  JSON.stringify({
    products: products.length,
    contactStates: products.reduce((sum, p) => sum + p.states.length, 0),
    duration: result.duration,
    keyframes: JSON.stringify(result).length,
    referenceDirectory: referenceDirectory || null,
  }),
);
