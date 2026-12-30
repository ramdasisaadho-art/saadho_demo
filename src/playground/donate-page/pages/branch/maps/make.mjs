/*
  Cuts the branch out of the painting of the valley (the footer's own hand), and says how it grows.
      node src/playground/donate-page/pages/branch/maps/make.mjs <the painting, 2172 × 724>

  It writes
    assets/paintings/dana-branch.webp         the branch in its gold, its paper taken away
    assets/paintings/dana-branch-spring.webp  the same in young leaf
    ./grows.webp                              when paint comes where, 0 to 255: from the trunk out along the wood, each leaf a little after its twig
    ./grows-spring.webp                       the same of the spring one: green, its bare wood; blue, its young leaves, a few and then more (wood: 0); and red,
                                              where wood is that a leaf will hide: it is seen until then

  All places here are in px of the painting made 2.6 times as large (2288 × 910): so it can be looked at while one writes them.
*/
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const paintings = join(here, '../../../../../../assets/paintings');
const [W, H] = [2288, 910];
const WIDE = 2048;
const PAPER = [251, 240, 221];

/** Under this line are hills, and right of the last twig the sky's wash. */
const GROUND = [[0, 912], [28, 880], [74, 826], [104, 792], [138, 748], [180, 716], [236, 748], [300, 732], [366, 700], [380, 674], [440, 668], [540, 660], [640, 662], [760, 632], [850, 610], [960, 632], [1600, 640], [1700, 590], [1850, 540], [1960, 470], [2060, 330], [2288, 230]];

/** The wood, as it runs: [x, y, how thick]. The first is the trunk. */
const WOOD = [
  [[-10, 860, 84], [40, 782, 74], [84, 735, 62], [160, 690, 52], [210, 648, 50], [250, 602, 44], [322, 550, 42], [400, 522, 36], [490, 490, 32], [580, 480, 28], [660, 474, 26], [750, 472, 30], [850, 495, 24], [990, 515, 22], [1090, 500, 22], [1160, 514, 16], [1270, 514, 14], [1380, 512, 16], [1450, 492, 14], [1520, 460, 14], [1600, 436, 18], [1680, 437, 14], [1780, 405, 10], [1860, 385, 10], [1920, 355, 9], [1970, 320, 9], [2010, 265, 8], [2070, 230, 7], [2160, 180, 7], [2215, 165, 6]],
  [[750, 472, 24], [800, 440, 22], [850, 405, 22], [940, 380, 16], [990, 345, 14], [1040, 315, 12], [1130, 285, 12], [1170, 270, 14], [1280, 258, 11], [1400, 222, 8], [1470, 185, 6]],
  [[1280, 258, 9], [1390, 262, 7], [1450, 252, 6]],
  [[850, 405, 14], [870, 370, 12], [910, 320, 8], [950, 290, 6]],
  [[1090, 497, 16], [1170, 470, 14], [1290, 445, 14], [1390, 420, 14], [1475, 405, 10]],
  [[1390, 420, 11], [1430, 385, 10], [1500, 345, 10], [1590, 300, 8], [1670, 278, 6], [1750, 262, 5]],
  [[1600, 436, 10], [1650, 405, 9], [1720, 355, 8], [1790, 340, 5]],
  [[84, 728, 18], [110, 650, 16], [160, 585, 16], [215, 515, 14], [260, 465, 13], [300, 425, 11], [322, 402, 9]],
  [[300, 425, 8], [390, 410, 9], [450, 410, 11], [500, 380, 13], [556, 375, 8]],
  [[332, 540, 16], [370, 490, 11], [405, 450, 9], [455, 405, 9], [520, 325, 9], [600, 285, 7], [690, 238, 11], [800, 186, 8], [890, 160, 7], [990, 120, 6], [1130, 66, 5]],
  [[690, 238, 11], [710, 198, 9]],
  [[510, 482, 14], [560, 420, 12], [620, 378, 9], [700, 330, 7], [770, 272, 6], [830, 226, 5]],
  [[-4, 526, 26], [40, 440, 20], [85, 375, 18], [125, 345, 18], [190, 318, 16], [260, 310, 11], [325, 308, 8]],
  [[75, 410, 16], [180, 385, 11], [250, 388, 8], [322, 402, 7]],
  [[125, 345, 10], [160, 290, 6], [190, 245, 5]],
  [[6, 498, 10], [60, 478, 7], [110, 460, 6]],
  [[325, 308, 8], [370, 275, 9], [400, 238, 9], [450, 180, 7], [520, 145, 5], [580, 120, 4]],
  [[400, 238, 8], [490, 212, 7], [600, 162, 5], [680, 147, 4]],
  [[420, 528, 13], [500, 548, 11], [570, 555, 11], [640, 540, 9], [740, 515, 7]],
  [[230, 652, 14], [330, 655, 10], [410, 655, 11], [470, 625, 9], [530, 608, 7]],
  [[860, 498, 11], [890, 520, 9], [930, 560, 6]],
  [[1160, 470, 9], [1230, 398, 9], [1275, 365, 8], [1310, 335, 6]],
  [[1380, 512, 10], [1425, 526, 8], [1450, 550, 6]],
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const along = (line, x) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [[a, m], [e, n]] = [line[i - 1], line[i]]; return m + ((n - m) * (x - a)) / (e - a); } return line.at(-1)[1]; };
/** The same for the same place, every time it is run. */
const chance = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const paint = await sharp(process.argv[2]).removeAlpha().extract({ left: 0, top: 0, width: 880, height: 350 }).resize(W, H, { kernel: 'lanczos3', fit: 'fill' }).raw().toBuffer();
const N = W * H;

// ---------- What is paint, and what is the paper's grain ----------
const far = new Float32Array(N);
for (let i = 0; i < N; i++) far[i] = Math.max(PAPER[0] - paint[i * 3], PAPER[1] - paint[i * 3 + 1], (PAPER[2] - paint[i * 3 + 2]) * 0.8);
const over = (i) => (i / W | 0) < along(GROUND, i % W);

/** Every place within r of one that is on (a square: near enough). */
function near(mask, r) {
  const across = new Uint8Array(N), out = new Uint8Array(N);
  for (let y = 0; y < H; y++) {
    let last = -1e9; for (let x = 0; x < W; x++) { if (mask[y * W + x]) last = x; if (x - last <= r) across[y * W + x] = 1; }
    last = 1e9; for (let x = W - 1; x >= 0; x--) { if (mask[y * W + x]) last = x; if (last - x <= r) across[y * W + x] = 1; }
  }
  for (let x = 0; x < W; x++) {
    let last = -1e9; for (let y = 0; y < H; y++) { if (across[y * W + x]) last = y; if (y - last <= r) out[y * W + x] = 1; }
    last = 1e9; for (let y = H - 1; y >= 0; y--) { if (across[y * W + x]) last = y; if (last - y <= r) out[y * W + x] = 1; }
  }
  return out;
}
const not = (mask) => mask.map((v) => 1 - v);

/** The pieces a mask falls into: { of: which piece each place is in (0: none), all: [{ size, x, y, most }] }. */
function pieces(mask) {
  const of = new Int32Array(N), all = [null], stack = [];
  for (let s = 0; s < N; s++) {
    if (!mask[s] || of[s]) continue;
    const id = all.length; let size = 0, sx = 0, sy = 0, most = 0; stack.push(s); of[s] = id;
    while (stack.length) {
      const i = stack.pop(), x = i % W; size++; sx += x; sy += i / W | 0; most = Math.max(most, far[i]);
      for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < N && mask[j] && !of[j]) { of[j] = id; stack.push(j); }
    }
    all.push({ size, x: sx / size, y: sy / size, most });
  }
  return { of, all };
}

const strong = Uint8Array.from(far, (v, i) => (v > 34 && over(i) ? 1 : 0));
const { of: strongOf, all: strongAll } = pieces(strong);
// A dot of paint is dark in its middle; the grain never is
const kept = Uint8Array.from(strong, (v, i) => (v && strongAll[strongOf[i]].most > 52 && strongAll[strongOf[i]].size > 8 ? 1 : 0));
const round = near(kept, 3);
const alpha = new Float32Array(N);
for (let i = 0; i < N; i++) if (round[i] && over(i)) alpha[i] = clamp((far[i] - 20) / 46) * clamp((along(GROUND, i % W) - (i / W | 0)) / 8);

// ---------- Wood and leaf ----------
const isDark = (i) => Math.max(paint[i * 3], paint[i * 3 + 1], paint[i * 3 + 2]) < 122;
/** From here on wood is as broad as a leaf: what is light in it is bark. */
const THICK = 19;
const wood = new Uint8Array(N), thick = new Uint8Array(N), hidden = new Uint8Array(N);
for (const line of WOOD) for (let k = 1; k < line.length; k++) {
  const [[ax, ay, aw], [bx, by, bw]] = [line[k - 1], line[k]], long = Math.hypot(bx - ax, by - ay);
  for (let s = 0; s <= long; s++) {
    const t = s / long, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, r = (aw + (bw - aw) * t) / 2;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
      const i = y * W + x;
      if (Math.hypot(x - cx, y - cy) > r) continue;
      if (r > THICK / 2) thick[i] = 1;
      if (Math.hypot(x - cx, y - cy) < r * 0.6 && !isDark(i)) hidden[i] = 1;
      // (a leaf over a twig hides it)
      if (r > THICK / 2 || isDark(i) || !alpha[i]) wood[i] = 1;
    }
  }
}
const isPaint = Uint8Array.from(alpha, (a) => (a > 0.3 ? 1 : 0));
// What is as broad as a leaf, and no wood; and all that hangs together with it
const broad = near(not(near(not(Uint8Array.from(isPaint, (v, i) => (v && !wood[i] ? 1 : 0))), 4)), 6);
// (what stands under the trunk is a twig of its own)
const isUnder = (i) => i % W < 150 && i / W > 690;
const leaf = Uint8Array.from(broad, (v, i) => (v && alpha[i] > 0 && !wood[i] && !isUnder(i) ? 1 : 0));
const leaves = pieces(leaf);
/** Slow waves from 0 to 1 over the whole of it, so that no two places of a large bough are of quite the same time, or green. */
function waves(x, y, wide, seed) {
  const [X, Y] = [Math.floor(x / wide), Math.floor(y / wide)], [a, b] = [smooth(0, 1, x / wide - X), smooth(0, 1, y / wide - Y)];
  const c = (i, j) => chance((X + i) * 13.7 + (Y + j) * 57.3 + seed);
  return (c(0, 0) * (1 - a) + c(1, 0) * a) * (1 - b) + (c(0, 1) * (1 - a) + c(1, 1) * a) * b;
}

// ---------- When paint comes: the way from the trunk, short along wood, long over bare paper ----------
const [w, h] = [W / 2, H / 2];
const at = (x, y) => Math.min(H - 1, y * 2) * W + Math.min(W - 1, x * 2);
function way(from, costs) {
  const dist = new Float64Array(w * h).fill(Infinity), heap = [];
  const push = (d, i) => { let k = heap.push([d, i]) - 1; while (k) { const up = (k - 1) >> 1; if (heap[up][0] <= d) break; heap[k] = heap[up]; k = up; } heap[k] = [d, i]; };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= last[0]) break; heap[k] = heap[c]; k = c; } heap[k] = last; }
    return top;
  };
  for (const [x, y, d] of from) { const i = Math.round(y / 2) * w + Math.round(x / 2); dist[i] = d; push(d, i); }
  while (heap.length) {
    const [d, i] = pop(); if (d > dist[i]) continue;
    const x = i % w, y = i / w | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const j = Y * w + X, n = d + costs[j] * (dx && dy ? 1.414 : 1); if (n < dist[j]) { dist[j] = n; push(n, j); }
    }
  }
  return dist;
}
const costs = new Float32Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y); costs[y * w + x] = wood[i] && alpha[i] > 0.2 ? 1 : wood[i] ? 1.3 : leaf[i] ? 2 : alpha[i] > 0.2 ? 1.5 : 5; }
const dist = way([[4, 880, 0], [4, 850, 0], [4, 815, 0], [2, 520, 260], [2, 670, 200]], costs);

// Each leaf by itself: where its paint begins, and how far it goes from there
const own = leaves.all.map((p) => p && { ...p, begins: Infinity, ends: 0 });
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = own[leaves.of[at(x, y)]]; if (l) { const d = dist[y * w + x]; l.begins = Math.min(l.begins, d); l.ends = Math.max(l.ends, d); } }
const real = own.filter((l) => l && l.size > 60 && Number.isFinite(l.begins));
const longest = Math.max(...real.map((l) => l.ends));
console.log(`${real.length} leaves; the longest way ${longest.toFixed(0)}`);
// A few, then more: how many are out grows with the square of the time. Those nearer the wood's beginning a little sooner
real.map((l) => [l, chance(l.x + l.y * 3.7) + 0.35 * (l.begins / longest)]).sort((a, b) => a[1] - b[1]).forEach(([l], k) => { l.spring = 0.74 * Math.sqrt((k + 0.4) / real.length); l.large = clamp(l.size / 9000); l.tone = chance(l.x * 1.3 + l.y); });

const [grows, growsSpring] = [Buffer.alloc(w * h), Buffer.alloc(w * h * 3)];
// It slows as twigs grow thin
const time = (v) => clamp(v / (longest * 1.12)) ** 0.86;
// (only where leaves are: elsewhere the wood is all there)
const byLeaves = near(leaf, 7);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = at(x, y), k = y * w + x, l = own[leaves.of[i]], d = dist[k];
  const isLeaf = l?.spring !== undefined;
  const inner = isLeaf ? d - l.begins : 0;
  grows[k] = (isLeaf ? time(d + 60 + 60 * chance(l.x) + inner * 0.7) : time(d)) * 255;
  growsSpring[k * 3] = byLeaves[i] && !thick[i] ? 255 * Math.min(1, (hidden[i] + hidden[i + 1] + hidden[i + W] + hidden[i + W + 1]) / 4) : 0;
  growsSpring[k * 3 + 1] = time(d) * 255;
  growsSpring[k * 3 + 2] = isLeaf ? clamp(0.04 + l.spring * (1 - 0.3 * l.large) + 0.3 * l.large * waves(x * 2, y * 2, 90, 3) + (0.2 * inner) / Math.max(90, l.ends - l.begins)) * 255 : 0;
}
// Past a leaf's edge its time goes on, so that nothing between two pixels is of another time
for (let turn = 0; turn < 5; turn++) {
  const [was, wasSpring] = [Buffer.from(grows), Buffer.from(growsSpring)];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const k = y * w + x, i = at(x, y);
    if (wasSpring[k * 3 + 2] || (wood[i] && alpha[i] > 0.3) || alpha[i] > 0.5) continue;
    const beside = [k - 1, k + 1, k - w, k + w].find((j) => wasSpring[j * 3 + 2]);
    if (beside === undefined) continue;
    grows[k] = was[beside];
    growsSpring[k * 3 + 2] = wasSpring[beside * 3 + 2];
  }
}
for (const [name, map, channels] of [['grows', grows, 1], ['grows-spring', growsSpring, 3]]) await sharp(map, { raw: { width: w, height: h, channels } }).webp({ lossless: true, effort: 6 }).toFile(join(here, `${name}.webp`));

// ---------- The two pictures ----------
/** A gold or olive leaf as a young one: its hue is given, its light and dark are the painter's. */
function young([r, g, b], tone) {
  const l = clamp(0.13 + ((r * 0.36 + g * 0.54 + b * 0.1) / 255) * 0.9);
  const hue = [0.89 + 0.12 * tone, 1, 0.3 + 0.1 * (1 - tone)];
  // (a little of the painting's own grey in it)
  return hue.map((c) => clamp(l * (c + (1 - c) * (0.1 + 0.9 * smooth(0.7, 1, l)))) * 224);
}
// Bark, with a soft edge towards what grows on it
const bark = await sharp(Buffer.from(thick.map((v) => v * 255)), { raw: { width: W, height: H, channels: 1 } }).blur(2.5).toColourspace('b-w').raw().toBuffer();
const gold = Buffer.alloc(N * 4), spring = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const a = alpha[i]; if (!a) continue;
  // The paint alone, without the paper that shines through it
  const thin = Math.max(a, 0.4);
  const c = [0, 1, 2].map((j) => clamp((paint[i * 3 + j] - PAPER[j] * (1 - thin)) / thin, 0, 255));
  // What is light, and no bark, is leaf or shoot
  const isYoung = smooth(100, 142, Math.max(...c)) * (1 - bark[i] / 255);
  const g = young(c, waves(i % W, i / W | 0, 70, 9));
  for (let j = 0; j < 3; j++) { gold[i * 4 + j] = c[j]; spring[i * 4 + j] = c[j] + (g[j] - c[j]) * isYoung; }
  gold[i * 4 + 3] = spring[i * 4 + 3] = a * 255;
}
for (const [name, picture] of [['dana-branch', gold], ['dana-branch-spring', spring]]) {
  const { size } = await sharp(picture, { raw: { width: W, height: H, channels: 4 } }).resize(WIDE).webp({ quality: 86, alphaQuality: 88, effort: 6 }).toFile(join(paintings, `${name}.webp`));
  console.log(name, `${(size / 1024).toFixed(0)} KB`);
}

// To look at, in a folder that is given: the wood red, each leaf in a colour of its own
if (process.argv[3]) {
  const seen = Buffer.alloc(N * 3);
  for (let i = 0; i < N; i++) {
    const l = own[leaves.of[i]];
    seen.set(l?.spring !== undefined ? [60, 120 + 130 * l.tone, 255 * l.spring] : wood[i] && alpha[i] > 0.2 ? [230, 40, 40] : wood[i] ? [90, 0, 0] : alpha[i] > 0.2 ? [255, 220, 0] : [0, 0, 0], i * 3);
  }
  await sharp(seen, { raw: { width: W, height: H, channels: 3 } }).jpeg().toFile(join(process.argv[3], 'parts.jpg'));
  await sharp(join(here, 'grows-spring.webp')).jpeg().toFile(join(process.argv[3], 'grows.jpg'));
}
