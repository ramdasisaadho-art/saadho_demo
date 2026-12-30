/*
  Draws what lies on the glass, from the photograph, into pictures/:  node src/studies/scenesheet/drawGlass.mjs

    garden.webp    the garden going on past the photograph's left edge (its mirror, softer), so that the glass can be wider than the photograph
    mist.webp      the scene as mist shows it: blurred, paler, cooler, uneven, with the paths of a few drops that ran down
    beads.webp     the fine beads the mist is made of, a tile
    paper.webp     the shape in which the mist thickens to paper under the page's own words, on a laptop, as a mask
    clearing.webp  the shape of a place where the mist has gone, as a mask: uneven at its edge, a few beads left in it
    edge.webp      breath along an edge of the pane, as a mask: whole along the edge itself, in the middle of its height, and thinning out over and under it as
                   clouds do

  All but paper, clearing and edge are in the scene's own box: the photograph, and a quarter of its width more at its left (--scene-w in scene-misted.css).
*/
import sharp from 'sharp';

const HERE = import.meta.dirname;
const PHOTO = `${HERE}/../../../assets/photos/seva/sadhana-embrace.jpg`;
const out = (name) => `${HERE}/pictures/${name}.webp`;

// The same picture each time
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Soft uneven noise, 0–1, `size` px from hill to hill; in several finer steps on top of each other. It joins itself where `wrap` says how wide it is. */
function hills(size, steps = 4) {
  const grids = Array.from({ length: steps }, () => Array.from({ length: 64 * 64 }, random));
  const at = (grid, x, y) => grid[(((y % 64) + 64) % 64) * 64 + (((x % 64) + 64) % 64)];
  return (x, y) => {
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < steps; i += 1) {
      const u = (x / size) * 2 ** i;
      const v = (y / size) * 2 ** i;
      const [ux, vy] = [Math.floor(u), Math.floor(v)];
      const [fx, fy] = [smooth(0, 1, u - ux), smooth(0, 1, v - vy)];
      const top = at(grids[i], ux, vy) * (1 - fx) + at(grids[i], ux + 1, vy) * fx;
      const foot = at(grids[i], ux, vy + 1) * (1 - fx) + at(grids[i], ux + 1, vy + 1) * fx;
      sum += (top * (1 - fy) + foot * fy) / 2 ** i;
      weight += 1 / 2 ** i;
    }
    return sum / weight;
  };
}

const { width: PW, height: PH } = await sharp(PHOTO).metadata();
const MORE = Math.round(PW / 4);
const UNDER = 200; // how far the garden goes on under the photograph, whose edge fades over it

// The scene: the photograph, and its mirror at its left
const mirror = await sharp(PHOTO).extract({ left: 0, top: 0, width: MORE, height: PH }).flop().toBuffer();
const scene = await sharp({ create: { width: PW + MORE, height: PH, channels: 3, background: '#000' } })
  .composite([{ input: mirror, left: 0, top: 0 }, { input: PHOTO, left: MORE, top: 0 }])
  .png()
  .toBuffer();
await sharp(await sharp(scene).blur(7).toBuffer())
  .extract({ left: 0, top: 0, width: MORE + UNDER, height: PH })
  .resize({ height: 760 })
  .webp({ quality: 62 })
  .toFile(out('garden'));

// ---------- The mist ----------
{
  const W = 1500;
  const H = Math.round((W * PH) / (PW + MORE));
  const soft = await sharp(scene).resize(W, H).blur(17).removeAlpha().raw().toBuffer();
  const cloud = hills(260);
  const fine = hills(46, 3);
  // Drops that ran down, each to a bead at its foot: across, from, how far (of the scene), how wide. None over a face
  const runs = [
    [0.052, 0.36, 0.2, 1.7], [0.083, 0.5, 0.16, 1.2], [0.31, 0.06, 0.27, 1.5], [0.327, 0.1, 0.1, 1.1], [0.405, 0.04, 0.13, 1.2],
    [0.672, 0.2, 0.2, 1.8], [0.69, 0.14, 0.11, 1.1], [0.83, 0.28, 0.3, 1.5], [0.868, 0.24, 0.16, 1.2], [0.935, 0.1, 0.3, 1.9], [0.955, 0.3, 0.12, 1.1],
  ];
  const thin = new Float32Array(W * H); // how much of the mist a run has taken
  const lit = new Float32Array(W * H); // the light at the foot of its bead
  const mark = (field, x, y, v) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    field[y * W + x] = Math.max(field[y * W + x], v);
  };
  runs.forEach(([across, down, far, wide], n) => {
    const [from, long] = [down * H, far * H];
    const middle = (y) => across * W + Math.sin(y / 37 + n) * 1.8 + Math.sin(y / 11 + n) * 0.6;
    for (let y = Math.floor(from); y < from + long; y += 1) {
      const t = (y - from) / long;
      const half = wide * (0.6 + 0.5 * t);
      for (let x = Math.floor(middle(y) - 6); x <= middle(y) + 6; x += 1) mark(thin, x, y, (1 - smooth(half * 0.4, half * 1.6, Math.abs(x - middle(y)))) * smooth(0, 0.4, t) * 0.8);
    }
    const [bx, by, br] = [middle(from + long), from + long, wide * 2];
    for (let y = Math.floor(by - br * 2); y <= by + br * 2; y += 1) {
      for (let x = Math.floor(bx - br * 2); x <= bx + br * 2; x += 1) {
        mark(thin, x, y, 1 - smooth(0.75, 1.25, Math.hypot((x - bx) / br, (y - by) / (br * 1.25))));
        mark(lit, x, y, 1 - smooth(0.2, 0.6, Math.hypot(x - bx, y - by - br * 0.6) / br));
      }
    }
  });
  const px = Buffer.alloc(W * H * 3);
  const MILK = [235, 239, 237];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 3;
      const [r, g, b] = [soft[i], soft[i + 1], soft[i + 2]];
      const grey = r * 0.3 + g * 0.59 + b * 0.11;
      const uneven = (cloud(x, y) - 0.5) * 0.42 + (fine(x, y) - 0.5) * 0.1;
      // Thicker low down, where the words are written
      const milk = clamp(0.57 + 0.17 * smooth(0.36, 0.56, y / H) + uneven * (1 - 0.45 * smooth(0.36, 0.56, y / H)), 0.4, 0.88) * (1 - 0.42 * thin[y * W + x]) + 0.5 * lit[y * W + x];
      [r, g, b].forEach((v, c) => {
        const paler = v + (grey - v) * 0.4;
        px[i + c] = clamp(paler * (1 - milk) + MILK[c] * milk, 0, 255);
      });
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 72 }).toFile(out('mist'));
}

// ---------- The beads ----------
{
  const N = 410;
  const light = new Float32Array(N * N); // over 0 lighter, under 0 darker
  const put = (x, y, v) => {
    const i = (((y % N) + N) % N) * N + (((x % N) + N) % N);
    light[i] = clamp(light[i] + v, -1, 1);
  };
  for (let i = 0; i < 16700; i += 1) {
    const [x, y] = [random() * N, random() * N];
    const r = 0.7 + random() ** 7 * 2.6;
    const strong = 0.35 + random() * 0.65;
    for (let py = Math.floor(y - r - 1); py <= y + r + 1; py += 1) {
      for (let qx = Math.floor(x - r - 1); qx <= x + r + 1; qx += 1) {
        const d = Math.hypot(qx - x, py - y) / r;
        if (d > 1.15) continue;
        // A bead shows the world upside down: the sky at its foot, the ground at its top
        const side = (py - y) / r;
        put(qx, py, strong * (1 - smooth(0.7, 1.15, d)) * (side * 0.75 + 0.12));
      }
    }
  }
  const px = Buffer.alloc(N * N * 4);
  light.forEach((v, i) => {
    const tone = v > 0 ? 255 : 58;
    px[i * 4] = tone;
    px[i * 4 + 1] = v > 0 ? 255 : 60;
    px[i * 4 + 2] = v > 0 ? 252 : 62;
    px[i * 4 + 3] = Math.abs(v) * (v > 0 ? 150 : 92);
  });
  await sharp(px, { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 30, alphaQuality: 45 }).toFile(out('beads'));
}

// ---------- Where it is as thick as paper ----------
{
  const [W, H] = [420, 420];
  const edge = hills(120, 4);
  const px = Buffer.alloc(W * H * 4, 255);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const far = ((x / W) ** 3.6 + (y / H) ** 3.6) ** (1 / 3.6) + (edge(x, y) - 0.5) * 0.16;
      px[(y * W + x) * 4 + 3] = 255 * (1 - smooth(0.72, 0.95, far)) * (1 - smooth(0.94, 1, Math.max(x / W, y / H)));
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 40, alphaQuality: 80 }).toFile(out('paper'));
}

// ---------- A place that has cleared ----------
{
  const [W, H] = [720, 360];
  const edge = hills(90, 4);
  const fleck = hills(5, 2);
  const px = Buffer.alloc(W * H * 4, 255);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      // Nearly a rectangle with round ends: as a line of words is
      const [u, v] = [Math.abs(x / W - 0.5) * 2, Math.abs(y / H - 0.5) * 2];
      const far = (u ** 3.2 + v ** 2.4) ** (1 / 2.6) + (edge(x, y) - 0.5) * 0.34;
      const gone = 1 - smooth(0.56, 0.9, far);
      const left = smooth(0.6, 0.8, fleck(x, y)) * smooth(0.5, 0.75, far) * 0.4;
      px[(y * W + x) * 4 + 3] = 255 * clamp(gone - left) * (1 - smooth(0.93, 1, Math.max(u, v)));
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 40, alphaQuality: 80 }).toFile(out('clearing'));
}

// ---------- Breath along the edge ----------
{
  const [W, H] = [2000, 300];
  const cloud = hills(190, 2);
  const wisp = hills(80, 2);
  const px = Buffer.alloc(W * H * 4, 255);
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      // How far from the edge, which is in the middle, 0 to 1, up or down
      const far = Math.abs(y / H - 0.5) * 2;
      const uneven = (cloud(x, y * 0.7) - 0.5) * 1.5 + (wisp(x, y * 0.7) - 0.5) * 0.4;
      const here = far + uneven * smooth(0, 0.35, far);
      px[(y * W + x) * 4 + 3] = 255 * (1 - smooth(0.02, 0.92, here)) * (1 - smooth(0.55, 1, far));
    }
  }
  await sharp(px, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 40, alphaQuality: 100 }).toFile(out('edge'));
}
