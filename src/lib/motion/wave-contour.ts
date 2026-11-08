export type WavePose = {
  left: number;
  leftControl: number;
  leftJoint: number;
  middleControl: number;
  rightJoint: number;
  rightControl: number;
  right: number;
};

const poseKeys = [
  "left",
  "leftControl",
  "leftJoint",
  "middleControl",
  "rightJoint",
  "rightControl",
  "right",
] as const;
type Weights = number[];

export function createWavePose(): WavePose {
  return {
    left: 0,
    leftControl: 0,
    leftJoint: 0,
    middleControl: 0,
    rightJoint: 0,
    rightControl: 0,
    right: 0,
  };
}

// A smooth displacement field follows CRAV's three overlapping regions. Apply it
// to the authored contour, rather than replacing Cane's geometry with another SVG.
const regions = [
  {
    x: [0, 0, 0.12, 0.3],
    y: [
      [1, 0, 0, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0, 0],
    ],
  },
  {
    x: [0.3, 0.48, 0.56, 0.73],
    y: [
      [0, 0, 1, 0, 0, 0, 0],
      [0, -1, 2, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 1, 0, 0],
    ],
  },
  {
    x: [0.73, 0.9, 0.92, 1],
    y: [
      [0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, -1, 2, 0, 0],
      [0, 0, 0, 0, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 1],
    ],
  },
];

function fieldWeights(x: number, width: number) {
  const position = Math.min(1, Math.max(0, x / width));
  const region = regions.find((region) => position <= region.x[3]) ?? regions[2];
  let low = 0;
  let high = 1;
  // X is fixed. Resolve and cache these coefficients once, never in an animation frame.
  for (let step = 0; step < 24; step++) {
    const t = (low + high) / 2;
    const u = 1 - t;
    const at =
      u ** 3 * region.x[0] +
      3 * u * u * t * region.x[1] +
      3 * u * t * t * region.x[2] +
      t ** 3 * region.x[3];
    if (at < position) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  const u = 1 - t;
  const basis = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  const derivative = [-3 * u * u, 3 * u * u - 6 * u * t, 6 * u * t - 3 * t * t, 3 * t * t];
  const dx = derivative.reduce((sum, weight, index) => sum + weight * region.x[index], 0) * width;
  return {
    value: poseKeys.map((_, index) =>
      basis.reduce((sum, weight, point) => sum + weight * region.y[point][index], 0),
    ),
    slope: poseKeys.map((_, index) =>
      Math.abs(dx) < 0.0001
        ? 0
        : derivative.reduce((sum, weight, point) => sum + weight * region.y[point][index], 0) / dx,
    ),
  };
}

/** Compile absolute M/L/C/H/V/Z contours; keep straight fill edges fixed. */
export function createWaveContour(path: string, width: number, amplitude = 1) {
  const commands = Array.from(path.matchAll(/([MLCHVZ])([^MLCHVZ]*)/g), (match) => ({
    type: match[1],
    values: (match[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number),
  }));
  const updates: { command: number; coordinate: number; weights: Weights }[] = [];
  let x = 0;
  let y = 0;
  let previous = { command: 0, coordinate: 1 };
  let first: { x: number; y: number } | undefined;
  const add = (command: number, coordinate: number, weights: Weights) =>
    updates.push({ command, coordinate, weights });
  commands.forEach((command, index) => {
    if (command.type === "C") {
      if (!first) {
        first = { x, y };
        add(previous.command, previous.coordinate, fieldWeights(x, width).value);
      }
      for (let point = 0; point < command.values.length; point += 6) {
        const start = fieldWeights(x, width);
        const endX = command.values[point + 4];
        const end = fieldWeights(endX, width);
        // Preserve the authored tangents at each moving endpoint. Adjacent
        // segments receive the same displacement and slope, avoiding new kinks.
        add(
          index,
          point + 1,
          start.value.map((value, key) => value + start.slope[key] * (command.values[point] - x)),
        );
        add(
          index,
          point + 3,
          end.value.map(
            (value, key) => value + end.slope[key] * (command.values[point + 2] - endX),
          ),
        );
        add(index, point + 5, end.value);
        x = endX;
        y = command.values[point + 5];
      }
    } else if (command.type === "M" || command.type === "L") {
      [x, y] = command.values;
      previous = { command: index, coordinate: 1 };
      // Some exports explicitly repeat the first contour point before Z.
      if (first && x === first.x && y === first.y) add(index, 1, fieldWeights(x, width).value);
    } else if (command.type === "H") x = command.values[0];
    else if (command.type === "V") y = command.values[0];
  });
  return (pose: WavePose) => {
    const values = poseKeys.map((key) => pose[key]);
    if (values.every((value) => value === 0)) return path;
    const result = commands.map((command) => ({ ...command, values: [...command.values] }));
    updates.forEach(({ command, coordinate, weights }) => {
      result[command].values[coordinate] +=
        amplitude * weights.reduce((sum, weight, key) => sum + weight * values[key], 0);
    });
    return result
      .map(
        (command) =>
          `${command.type}${command.values.map((value) => Number(value.toFixed(4))).join(" ")}`,
      )
      .join("");
  };
}
