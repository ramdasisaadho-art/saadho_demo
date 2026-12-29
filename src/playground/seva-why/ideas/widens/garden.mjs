/*
  The embrace with more garden over it (garden.jpg), for the river: there the photograph above it has to run into it, and its own top is bright sky between dark trunks,
  close over her hair, which stood in the cloth as torn white bits. Here the sky and the trunks at the very top are the garden's own soft greens, out of focus, and go on
  for a hand's breadth. Nothing of the three friends is touched.

    node src/playground/seva-why/ideas/widens/garden.mjs
*/
import sharp from 'sharp';

const MORE = 320;
const CELL = 20;
const photo = sharp('assets/photos/seva/seva-embrace.jpg').removeAlpha();
const { data, info: { width: W, height: H } } = await photo.raw().toBuffer({ resolveWithObject: true });

const ramp = (x, from, to) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const at = (x, y) => (y * W + x) * 3;
const light = (i) => 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];

// The garden's greens alone, far out of focus: what is green counts, all else is filled from what is near it
const [w, h] = [W / CELL, 32];
const sums = Array.from({ length: w * h }, () => [0, 0, 0, 0]);
for (let y = 0; y < h * CELL; y++) {
  for (let x = 0; x < W; x++) {
    const i = at(x, y);
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const sum = sums[Math.floor(y / CELL) * w + Math.floor(x / CELL)];
    if (g < r || g < b || light(i) < 60 || light(i) > 200) continue;
    sum[0] += r; sum[1] += g; sum[2] += b; sum[3] += 1;
  }
}
const REACH = 6;
const greens = Buffer.alloc(w * h * 3);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const near = [0, 0, 0, 0];
    sums.forEach((sum, i) => {
      const far = ((i % w) - x) ** 2 + (Math.floor(i / w) - y) ** 2;
      const much = Math.exp(-far / (2 * REACH ** 2)) + 1e-6;
      for (let k = 0; k < 4; k++) near[k] += sum[k] * much;
    });
    for (let k = 0; k < 3; k++) greens[(y * w + x) * 3 + k] = near[k] / near[3];
  }
}
const calm = await sharp(greens, { raw: { width: w, height: h, channels: 3 } }).resize(W, h * CELL, { kernel: 'cubic' }).blur(24).removeAlpha().raw().toBuffer();

// Where her hair begins, from the left
const HAIR = [[870, 300], [880, 215], [910, 185], [950, 150], [1000, 130], [1060, 115], [1100, 108], [1200, 112], [1250, 128], [1300, 165], [1340, 205], [1380, 240], [1410, 270], [1440, 300], [1480, 335], [1520, 380], [1560, 430], [1600, 500]];
const hairAt = (x) => {
  const n = HAIR.findIndex(([to]) => to > x);
  if (n < 1) return Infinity;
  const [[ax, ay], [bx, by]] = [HAIR[n - 1], HAIR[n]];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};

const out = Buffer.alloc(W * (H + MORE) * 3);
for (let y = -MORE; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const to = ((y + MORE) * W + x) * 3;
    const row = Math.max(0, y);
    const i = at(x, row);
    // (over its own top it goes back the way it came)
    const c = at(x, Math.abs(y));
    // The bell that hangs on the left goes too, and the trunks behind her go into the haze further down
    const trunks = ramp(x, 940, 1060) * (1 - ramp(x, 1560, 1700));
    const from = x < 560 ? 130 : 20 + 170 * trunks;
    const hair = ramp(y - hairAt(x), -16, 20);
    // The sky is gone further down than the rest
    const sky = x > 1000 ? ramp(light(i), 150, 200) * (1 - ramp(y, 300, 400)) : 0;
    const keeps = y >= 420 ? 1 : Math.max(hair, ramp(y, from, x < 560 ? 345 : 300 + 110 * trunks)) * (1 - sky * (1 - ramp(y - hairAt(x), 30, 60)));
    for (let k = 0; k < 3; k++) out[to + k] = keeps === 1 ? data[i + k] : data[i + k] * keeps + calm[c + k] * (1 - keeps);
  }
}
await sharp(out, { raw: { width: W, height: H + MORE, channels: 3 } }).resize(1600).jpeg({ quality: 84, mozjpeg: true }).toFile('src/playground/seva-why/ideas/widens/garden.jpg');
