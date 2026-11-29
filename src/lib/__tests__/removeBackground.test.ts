import { describe, expect, it } from "vitest";
import { removeBackground } from "../image/removeBackground";

/** Builds a w×h RGBA image filled with `bg`, with a `fg` square in the middle. */
function image(w: number, h: number, bg: number[], fg: number[], inset: number) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const inside = x >= inset && x < w - inset && y >= inset && y < h - inset;
      data.set([...(inside ? fg : bg), 255], (y * w + x) * 4);
    }
  return data;
}
const alphaAt = (d: Uint8ClampedArray, w: number, x: number, y: number) => d[(y * w + x) * 4 + 3];

describe("removeBackground", () => {
  it("removes a plain background and keeps the subject", () => {
    const d = image(20, 20, [255, 255, 255], [200, 30, 30], 5);
    const removed = removeBackground(d, 20, 20, { tolerance: 40, feather: 0 });
    expect(alphaAt(d, 20, 0, 0)).toBe(0);
    expect(alphaAt(d, 20, 10, 10)).toBe(255);
    expect(removed).toBeCloseTo(1 - 100 / 400, 5);
  });

  it("keeps background-coloured areas that aren't connected to the edge", () => {
    // White frame, red ring, white centre (e.g. a white shirt inside the subject).
    const w = 21;
    const d = image(w, w, [255, 255, 255], [200, 30, 30], 4);
    for (let y = 9; y <= 11; y++) for (let x = 9; x <= 11; x++) d.set([255, 255, 255, 255], (y * w + x) * 4);
    removeBackground(d, w, w, { tolerance: 40, feather: 0 });
    expect(alphaAt(d, w, 0, 0)).toBe(0);
    expect(alphaAt(d, w, 10, 10)).toBe(255);
  });
});
