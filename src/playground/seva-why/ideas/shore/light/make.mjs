/*
  Draws the light on the water, light/swell-<n>.avif and light/spark-<n>.avif, out of the photograph itself:

      /opt/homebrew/bin/node src/playground/seva-why/ideas/shore/light/make.mjs

  A glint is a crest of the water that is there, found in the photograph; each belongs to one picture, whole. The pictures light up one after another
  (shore.css), so a glint comes and goes in its place, as on the sea, and nothing slides over the water. Which picture a glint belongs to goes with its
  distance, so that the light seems to come in with the swell, and is shaken enough that nobody sees it go round.
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const PHOTO = at('../../../../../../assets/articles/profound-life-lessons-i-learnt-from-the-ocean.jpg');

/** The piece of the photograph the light lies on, in its own pixels, and how wide its pictures are. The same piece in shore.css. */
const PIECE = { left: 0, top: 820, width: 1120, height: 1060 };
const WIDE = 900;
const SETS = [
  { name: 'swell', layers: 6, fine: 1.5, broad: 13, from: 0.35, shake: 0.42, glow: 5, glowing: 0.8, sheen: 1.9 },
  { name: 'spark', layers: 4, fine: 0.9, broad: 6, from: 0.8, shake: 1, glow: 4, glowing: 1, sheen: 0 },
];
/** A glint is white where it is brightest, and has the evening's colour at its edge. */
const CORE = [255, 250, 240], EDGE = [255, 190, 142];

const { width: W, height: H } = PIECE;
const ROCKS = [
  [[165, 1092], [180, 1040], [300, 1012], [400, 992], [530, 1012], [665, 1080], [650, 1118], [420, 1126]],
  [[800, 1100], [960, 1105], [1075, 1150], [1120, 1200], [1120, 1250], [900, 1180]],
  [[690, 1215], [780, 1205], [1120, 1215], [1120, 1880], [610, 1880], [660, 1810], [590, 1690], [600, 1570], [690, 1500], [830, 1480], [810, 1410], [690, 1350]],
];

const mix = (a, b, t) => a + (b - a) * t;
const step = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
/** Always the same chance for the same number, so that the pictures come out the same again. */
const chance = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Soft by `sigma` pixels. */
function blur(values, sigma) {
  const reach = Math.ceil(sigma * 3);
  const weigh = Array.from({ length: reach * 2 + 1 }, (_, n) => Math.exp(-0.5 * ((n - reach) / sigma) ** 2));
  const all = weigh.reduce((sum, w) => sum + w);
  const pass = (from, along, across, by, next) => {
    const to = new Float32Array(from.length);
    for (let line = 0; line < across; line++)
      for (let n = 0; n < along; n++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += from[line * next + Math.min(along - 1, Math.max(0, n + k)) * by] * weigh[k + reach];
        to[line * next + n * by] = sum / all;
      }
    return to;
  };
  return pass(pass(values, W, H, 1, W), H, W, W, 1);
}

/** 1 on the water, 0 in the sky, on the rocks and on the person, soft between. */
async function water() {
  const shapes = ROCKS.map((points) => `<polygon points="${points.map(([x, y]) => `${x},${y - PIECE.top}`).join(' ')}"/>`).join('');
  const drawn = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/>${shapes}</svg>`))
    .blur(5).extractChannel(0).raw().toBuffer();
  return Float32Array.from(drawn, (v, i) => step(0.55, 1, v / 255) * step(838, 850, i / W + PIECE.top));
}

/** How much of the sun reaches a place: a narrow road under the sun, wider as it comes to us, gone before the words. */
function road(x, y) {
  const near = step(840, 1560, y);
  const off = (x - mix(345, 330, near)) / mix(78, 300, near ** 0.8);
  return Math.exp(-0.5 * off * off) * step(836, 852, y) * (1 - step(1430, 1690, y));
}

const photo = await sharp(PHOTO).extract(PIECE).greyscale().extractChannel(0).raw().toBuffer();
const bright = Float32Array.from(photo, (v) => v / 255);
const wet = await water();

for (const { name, layers, fine, broad, from, shake, glow, glowing, sheen } of SETS) {
  const near = blur(bright, fine), wide = blur(bright, broad);
  const crest = near.map((v, i) => v - wide[i]);
  const spread = blur(crest.map((v) => v * v), broad * 3).map((v) => Math.sqrt(v) + 0.004);
  const lit = crest.map((v, i) => {
    const x = i % W, y = Math.floor(i / W) + PIECE.top;
    // (what breaks white is foam, not light)
    const foam = step(905, 930, y) * (1 - step(1005, 1035, y));
    const sun = road(x, y) * wet[i] * (1 - 0.9 * foam);
    // The more sun, the smaller a crest may be that catches it; far out every one does
    return sun < 0.03 ? 0 : step(0, 0.8, v / spread[i] - from * step(860, 1080, y) - (1 - sun) * 1.3) * Math.min(1, sun * 2);
  });

  // Each crest as one glint: what hangs together goes to one picture
  const pictures = Array.from({ length: layers }, () => new Float32Array(W * H));
  const seen = new Uint8Array(W * H);
  let count = 0;
  for (let start = 0; start < lit.length; start++) {
    if (seen[start] || lit[start] < 0.05) continue;
    const found = [start];
    seen[start] = 1;
    let sumX = 0, sumY = 0;
    for (let n = 0; n < found.length && found.length < 2600; n++) {
      const i = found[n], x = i % W;
      sumX += x; sumY += (i - x) / W;
      for (const to of [x > 0 && i - 1, x < W - 1 && i + 1, i - W, i + W]) {
        if (to === false || to < 0 || to >= lit.length || seen[to] || lit[to] < 0.05) continue;
        seen[to] = 1;
        found.push(to);
      }
    }
    if (found.length < 5) continue;
    count++;
    const x = sumX / found.length, y = sumY / found.length;
    // Far waves lie close together, near ones wide apart
    const swell = 5.2 * Math.log2(1 + y / 130) + 0.5 * Math.sin(x / 95 + y / 140);
    const turn = (((-swell * (1 - shake * 0.6) + (chance(start) - 0.5) * 2 * shake) % 1) + 1) % 1;
    const own = pictures[Math.floor(turn * layers) % layers];
    const strong = mix(0.55, 1, chance(start + 7));
    for (const i of found) own[i] = lit[i] * strong;
  }

  let bytes = 0;
  for (const [n, own] of pictures.entries()) {
    const halo = blur(own, glow);
    // Round a wave that is lit the water is a little brighter too
    const around = sheen ? blur(own, 20) : own;
    const rgba = Buffer.alloc(W * H * 4);
    for (let i = 0; i < own.length; i++) {
      const alpha = Math.min(1, own[i] + (halo[i] * glowing + around[i] * sheen) * wet[i]);
      const hot = step(0.2, 0.8, alpha);
      for (let c = 0; c < 3; c++) rgba[i * 4 + c] = Math.round(mix(EDGE[c], CORE[c], hot));
      rgba[i * 4 + 3] = Math.round(255 * alpha);
    }
    const { size } = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).resize(WIDE).avif({ quality: 34, effort: 7 }).toFile(at(`./${name}-${n + 1}.avif`));
    bytes += size;
  }
  console.log(name, count, 'glints', Math.round(bytes / 1024), 'KB');
}

// The photograph has the light of its one moment in it. This picture takes most of that back, so that the light that moves lies on calm water
const colour = await sharp(PHOTO).extract(PIECE).removeAlpha().raw().toBuffer();
const bands = [0, 1, 2].map((c) => blur(Float32Array.from({ length: W * H }, (_, i) => colour[i * 3 + c]), 11));
const softer = blur(bright, 11);
const calm = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const y = Math.floor(i / W) + PIECE.top;
  bands.forEach((band, c) => { calm[i * 4 + c] = Math.round(band[i]); });
  calm[i * 4 + 3] = Math.round(255 * 0.75 * step(0.02, 0.12, bright[i] - softer[i]) * step(0.1, 0.5, road(i % W, y)) * wet[i] * (1 - step(900, 925, y) * (1 - step(1005, 1035, y))));
}
const { size } = await sharp(calm, { raw: { width: W, height: H, channels: 4 } }).resize(WIDE).avif({ quality: 34, effort: 7 }).toFile(at('./calm.avif'));
console.log('calm', Math.round(size / 1024), 'KB');
