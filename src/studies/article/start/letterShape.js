/*
  A letter of a face as points, for what a browser doesn't say of it, or not every browser the same: where its ink is.
  font: (size in px) => a canvas's font. It has to be there already
*/

/** How large it is set to be read; the room round it; the line it stands on */
export const SIZE = 200;
export const PAD = 100;
export const BASE = SIZE * 1.3;

/** The letter in points: on[y * w + x]. */
export function shapeOf(letter, font) {
  const canvas = document.createElement('canvas');
  canvas.width = 2 * PAD + SIZE * (0.6 + letter.length);
  canvas.height = SIZE * 2;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.font = font(SIZE);
  g.fillText(letter, PAD, BASE);
  const { data, width: w, height: h } = g.getImageData(0, 0, canvas.width, canvas.height);
  return { on: Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4 + 3] > 127 ? 1 : 0)), w, h };
}

/** From where to where its ink goes, in hundredths of its size: { left, right, down: under the line it stands on }. (Safari's measureText says only how far the pen goes.) */
export function inkOf(letter, font) {
  const { on, w } = shapeOf(letter, font);
  let [left, right, low] = [Infinity, 0, 0];
  on.forEach((is, i) => {
    if (!is) return;
    left = Math.min(left, i % w);
    right = Math.max(right, (i % w) + 1);
    low = Math.floor(i / w) + 1;
  });
  const small = (v) => (v / SIZE) * 100;
  return { left: small(left - PAD), right: small(right - PAD), down: small(low - BASE) };
}
