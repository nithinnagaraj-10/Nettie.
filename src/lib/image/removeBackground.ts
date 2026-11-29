/**
 * Edge-connected background removal for plain / studio backgrounds.
 *
 * 1. Sample the image border and find its dominant colours.
 * 2. Flood-fill inward from the border through pixels close to those colours.
 *    Only pixels *connected to the edge* are removed, so parts of the subject that
 *    happen to share the background colour (e.g. a white shirt on white) survive.
 * 3. Feather a thin band around the cut so edges aren't jagged.
 *
 * Pure function over RGBA pixels so it can run in tests or a worker.
 */
export interface RemoveBackgroundOptions {
  /** Colour distance (0–441) below which a pixel counts as background. */
  tolerance: number;
  /** Extra distance over which alpha fades from 0 to 255 at the cut edge. */
  feather?: number;
}

type RGB = [number, number, number];

function colourDistance(data: Uint8ClampedArray, i: number, c: RGB): number {
  const dr = data[i] - c[0];
  const dg = data[i + 1] - c[1];
  const db = data[i + 2] - c[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/** Dominant colours along the image border (up to 4), via coarse 4-bit-per-channel buckets. */
export function sampleBorderColours(data: Uint8ClampedArray, width: number, height: number): RGB[] {
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  let total = 0;
  const add = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    if (data[i + 3] < 16) return; // already transparent
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const b = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    b.n++;
    b.r += data[i];
    b.g += data[i + 1];
    b.b += data[i + 2];
    buckets.set(key, b);
    total++;
  };
  const step = Math.max(1, Math.floor(Math.max(width, height) / 400));
  for (let x = 0; x < width; x += step) {
    add(x, 0);
    add(x, height - 1);
  }
  for (let y = 0; y < height; y += step) {
    add(0, y);
    add(width - 1, y);
  }
  if (total === 0) return [];
  return [...buckets.values()]
    .filter((b) => b.n / total >= 0.05)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4)
    .map((b) => [Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n)] as RGB);
}

/**
 * Mutates `data` in place, setting alpha to 0 for background pixels.
 * Returns the fraction of pixels removed (0–1) so the UI can warn about odd results.
 */
export function removeBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  { tolerance, feather = 24 }: RemoveBackgroundOptions
): number {
  const colours = sampleBorderColours(data, width, height);
  if (colours.length === 0) return 0;

  const pixelCount = width * height;
  const dist = new Float32Array(pixelCount);
  for (let p = 0; p < pixelCount; p++) {
    let min = Infinity;
    for (const c of colours) {
      const d = colourDistance(data, p * 4, c);
      if (d < min) min = d;
    }
    dist[p] = min;
  }

  // Flood fill from every border pixel that looks like background.
  const isBg = new Uint8Array(pixelCount);
  const queue = new Int32Array(pixelCount);
  let head = 0;
  let tail = 0;
  const seed = (p: number) => {
    if (!isBg[p] && dist[p] < tolerance) {
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };
  for (let x = 0; x < width; x++) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    seed(y * width);
    seed(y * width + width - 1);
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    if (x > 0) seed(p - 1);
    if (x < width - 1) seed(p + 1);
    if (p >= width) seed(p - width);
    if (p < pixelCount - width) seed(p + width);
  }

  let removed = 0;
  for (let p = 0; p < pixelCount; p++) {
    const a = p * 4 + 3;
    if (isBg[p]) {
      data[a] = 0;
      removed++;
      continue;
    }
    // Feather only pixels touching the removed region.
    if (feather > 0 && dist[p] < tolerance + feather) {
      const x = p % width;
      const touches =
        (x > 0 && isBg[p - 1]) ||
        (x < width - 1 && isBg[p + 1]) ||
        (p >= width && isBg[p - width]) ||
        (p < pixelCount - width && isBg[p + width]);
      if (touches) {
        data[a] = Math.min(data[a], Math.round(((dist[p] - tolerance) / feather) * 255));
      }
    }
  }
  return removed / pixelCount;
}
