/*
  What the scene over the giving is drawn with. All of it is on one canvas: the people; over them the photograph of the thing with its outline open; and over
  both the paper, out of which the figures of the amount are cut.
*/
const mix = (from, to, t) => from + (to - from) * t;
/** Growing by the same share in the same time, which is going nearer at one pace. */
const nearer = (from, to, t) => from * (to / from) ** t;

/** Where a photograph lies so that the middle of what matters is in the middle of W × H, and all of that is covered: { x, y, k } */
export function framed({ width: w, height: h }, [cx, cy, share], W, H) {
  const k = Math.max(W / (share * w), W / w, H / h);
  return { k, x: Math.min(0, Math.max(W - w * k, W / 2 - cx * w * k)), y: Math.min(0, Math.max(H - h * k, H / 2 - cy * h * k)) };
}

export const between = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), k: mix(a.k, b.k, t) });

export function drawPhoto(ctx, image, { width, height }, { x, y, k }) {
  ctx.drawImage(image, x, y, width * k, height * k);
}

/** From its outline in the photograph as it lies in W × H, to where that outline is past all four edges. t: 0…1 */
export function goingIn(photo, W, H, t) {
  const start = framed(photo, photo.band, W, H);
  const xs = photo.shape.map(([x]) => x);
  const ys = photo.shape.map(([, y]) => y);
  const at = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  // (half of its box lies inside every one of these outlines)
  const end = Math.max((W * 2.2) / (Math.max(...xs) - Math.min(...xs)), (H * 2.2) / (Math.max(...ys) - Math.min(...ys)));
  const k = nearer(start.k, end, t);
  const done = (k - start.k) / (end - start.k);
  const [px, py] = [mix(start.x + at[0] * start.k, W / 2, done), mix(start.y + at[1] * start.k, H / 2, done)];
  return { k, x: px - at[0] * k, y: py - at[1] * k };
}

export function outline(ctx, shape, { x, y, k }) {
  ctx.beginPath();
  shape.forEach(([sx, sy], i) => (i ? ctx.lineTo(x + sx * k, y + sy * k) : ctx.moveTo(x + sx * k, y + sy * k)));
  ctx.closePath();
}

/**
 * The figures as they stand: { size, items: [{ sign, x }], y }, from where the words under them begin (`left`) to the close button (`right`). One size for every
 * amount, and a smaller one only for what is too long.
 */
export function setFigures(ctx, text, font, { W, H, left, right }) {
  const wide = W - left - right;
  const usual = Math.min(H * 0.8, (wide / measured(ctx, '₹11,000', font, 100)) * 100);
  const size = Math.min(usual, (wide / measured(ctx, text, font, 100)) * 100);
  ctx.font = font(size);
  let x = left - size * 0.03;
  const items = [...text].map((sign, i) => {
    const own = ctx.measureText(text.slice(0, i + 1)).width - ctx.measureText(text.slice(0, i)).width;
    x += own;
    // (counted from the right, so that a thousand stays a thousand when another figure comes before it)
    return { sign, x: x - own, from: text.length - i };
  });
  return { size, items, y: H * 0.53 + size * 0.345 };
}

function measured(ctx, text, font, size) {
  ctx.font = font(size);
  return ctx.measureText(text).width;
}

/** The middle of the widest stroke in the figures, and how wide it is: there one goes in. */
export function widestStroke(text, font, room) {
  const { W, H } = room;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.ceil(W), Math.ceil(H)];
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { size, items, y } = setFigures(ctx, text, font, room);
  ctx.font = font(size);
  items.forEach(({ sign, x }) => ctx.fillText(sign, x, y));
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  // The largest square that is all ink; of several, the one nearest to the middle
  let best = { side: 1, x: W / 2, y: H / 2, off: Infinity };
  let above = new Uint16Array(width);
  for (let j = 0; j < height; j++) {
    const row = new Uint16Array(width);
    for (let i = 0; i < width; i++) {
      if (data[(j * width + i) * 4 + 3] < 200) continue;
      row[i] = i && j ? Math.min(row[i - 1], above[i], above[i - 1]) + 1 : 1;
      const off = Math.abs(i - W / 2);
      if (row[i] > best.side || (row[i] === best.side && off < best.off)) best = { side: row[i], x: i + 0.5 - row[i] / 2, y: j + 0.5 - row[i] / 2, off };
    }
    above = row;
  }
  return best;
}
