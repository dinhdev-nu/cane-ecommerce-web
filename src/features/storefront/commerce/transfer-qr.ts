import { correction, generate, mode, type Bitmap2D } from "lean-qr";

const quietZone = 4;
const pixelsPerModule = 20;
const encoding = { minVersion: 6, minCorrectionLevel: correction.Q };

// Some mobile readers mistake a crossing of two finder-like runs for a
// fourth corner. Look for a dark core flanked by two single-module rings.
function hasExtraFinder({ get, size }: Bitmap2D) {
  function ring(x: number, y: number, dx: number, dy: number) {
    const gap = get(x + 2 * dx, y + 2 * dy) ? 3 : 2;
    return (
      get(x + dx, y + dy) &&
      !get(x + gap * dx, y + gap * dy) &&
      get(x + (gap + 1) * dx, y + (gap + 1) * dy) &&
      !get(x + (gap + 2) * dx, y + (gap + 2) * dy)
    );
  }
  for (let y = 3; y < size - 3; y++) {
    for (let x = 3; x < size - 3; x++) {
      if ((x < 7 && (y < 7 || y >= size - 7)) || (x >= size - 7 && y < 7)) continue;
      if (
        get(x, y) &&
        ring(x, y, 1, 0) &&
        ring(x, y, -1, 0) &&
        ring(x, y, 0, 1) &&
        ring(x, y, 0, -1)
      )
        return true;
    }
  }
  return false;
}

function encodeTransfer(payload: string) {
  const matrix = generate(payload, encoding);
  if (!hasExtraFinder(matrix)) return matrix;
  // Encode the two six-digit VietQR header fields as a separate segment.
  // Both encodings represent the identical payload, including the checksum.
  const data = mode.multi(mode.numeric(payload.slice(0, 12)), mode.auto(payload.slice(12)));
  const other = generate(data, encoding);
  return other.size <= matrix.size && !hasExtraFinder(other) ? other : matrix;
}

// Version 6 leaves the centre free of alignment patterns. Larger matrices
// must keep those patterns intact, even if that means omitting the wordmark.
function drawBranded(
  ctx: CanvasRenderingContext2D,
  matrix: Bitmap2D,
  ink: string,
  paper: string,
  font: string,
) {
  const { size } = matrix;
  const center = (size - 1) / 2;
  const far = size - 7;
  function dark(x: number, y: number) {
    if ((x < 7 && y < 7) || (x >= far && y < 7) || (x < 7 && y >= far)) return false;
    if (Math.abs(x - center) <= 7 && Math.abs(y - center) <= 3) return false;
    return matrix.get(x, y);
  }

  ctx.fillStyle = ink;
  ctx.beginPath();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!dark(x, y)) continue;
      const top = !dark(x, y - 1),
        bottom = !dark(x, y + 1);
      const left = !dark(x - 1, y),
        right = !dark(x + 1, y);
      ctx.roundRect(x, y, 1, 1, [
        top && left ? 0.36 : 0,
        top && right ? 0.36 : 0,
        bottom && right ? 0.36 : 0,
        bottom && left ? 0.36 : 0,
      ]);
    }
  }
  ctx.fill();

  for (const [x, y] of [
    [0, 0],
    [far, 0],
    [0, far],
  ]) {
    [1.96, 1.12, 0.8].forEach((radius, i) => {
      ctx.fillStyle = i === 1 ? paper : ink;
      ctx.beginPath();
      ctx.roundRect(x + i, y + i, 7 - 2 * i, 7 - 2 * i, radius);
      ctx.fill();
    });
  }

  // Render at the native PNG resolution using the exact header font.
  ctx.resetTransform();
  ctx.font = font;
  const metrics = ctx.measureText("CANE");
  const middle = ctx.canvas.width / 2;
  const x = middle + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
  const y = middle + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.lineJoin = "round";
  ctx.lineWidth = (100 * 5) / 39;
  ctx.strokeStyle = "white";
  ctx.strokeText("CANE", x, y);
  ctx.fillText("CANE", x, y);
}

export async function renderTransferQr(payload: string, element: HTMLElement): Promise<Blob> {
  const matrix = encodeTransfer(payload);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = (matrix.size + quietZone * 2) * pixelsPerModule;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const tokens = getComputedStyle(element);
  const ink = tokens.getPropertyValue("--cane-color-green").trim();
  const paper = tokens.getPropertyValue("--cane-color-warm-cream").trim();
  const family = tokens.getPropertyValue("--font-modak").trim();
  const font = "400 100px " + family;
  const branded =
    matrix.size === 41 &&
    ink &&
    paper &&
    family &&
    typeof ctx.roundRect === "function" &&
    (await document.fonts.load(font, "CANE").catch(() => [])).length > 0;

  ctx.fillStyle = branded ? paper : "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(pixelsPerModule, pixelsPerModule);
  ctx.translate(quietZone, quietZone);
  if (branded) {
    drawBranded(ctx, matrix, ink, paper, font);
  } else {
    ctx.fillStyle = "black";
    for (let y = 0; y < matrix.size; y++) {
      for (let x = 0; x < matrix.size; x++) {
        if (matrix.get(x, y)) ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("PNG unavailable"))),
      "image/png",
    );
  });
}
