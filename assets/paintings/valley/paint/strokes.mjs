/*
  The footer's painting taken apart into its strokes, and painted again with other colours. Its groups of one colour are drawn without soft edges,
  three times as large as the pictures; each part of a colour that hangs together is then a stroke, which knows where it lies and what
  it is a part of (places.mjs). So a stroke can be given a colour of its own, and its shape, its edge, the tooth of the paper and the
  bare paper beside it stay what they are.
*/
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { clamp, hex, hueOf, rgb, strengthOf } from './colour.mjs';
import { GROUNDS } from './grounds.mjs';
import { at, HILLS, partOf, SKYLINE, strayTo, WOODS } from './places.mjs';

/** The pictures' size, and how many points of the drawing one of theirs has each way */
export const WIDTH = 2880, HEIGHT = 840;
const FINE = 3;
const W = WIDTH * FINE, H = HEIGHT * FINE;
/** The part of the painting that is in them, in its own units: the whole width, from TOP down */
const TOP = 59, UNIT = 3600 / W;
export const VIEW = `0 ${TOP} 3600 ${HEIGHT * FINE * UNIT}`;
export const PAPER = GROUNDS.day;
const NONE = 65535;

const drawn = (inner) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW}" width="${W}" height="${H}"><g shape-rendering="crispEdges">${inner}</g></svg>`), { unlimited: true })
    .ensureAlpha().raw().toBuffer();

/** Which of the painting's colours is on top at each point, 0 where the paper is bare, and where the paper's tooth shows. */
async function coloursOf(file) {
  const text = readFileSync(file, 'utf8');
  let body = text.slice(text.indexOf('<g fill')).replace(/<!--[\s\S]*?-->/g, '').replace(/<\/svg>\s*$/, '');
  // The tooth lies over all but the last and darkest colours
  const from = body.indexOf('<defs>'), to = body.indexOf('</g>', body.indexOf('</defs>')) + 4;
  const tooth = body.slice(from, to).replace('fill="#FEF2DC" fill-opacity=".13"', 'fill="#fff"');
  const before = body.slice(0, from);
  const fills = [];
  body = (before + body.slice(to)).replace(/<g fill="(#[0-9A-F]+)"/g, (_, fill) => `<g fill="#${(fills.push(fill) * 4).toString(16).padStart(2, '0')}0000"`);
  const [flat, teeth] = [await drawn(body), await drawn(tooth)];
  const colour = new Uint8Array(W * H), grain = new Uint8Array(W * H);
  for (let i = 0; i < colour.length; i++) {
    if (flat[i * 4 + 3]) colour[i] = flat[i * 4] / 4;
    grain[i] = teeth[i * 4 + 3] > 127 ? 1 : 0;
  }
  return { colour, grain, fills, underTooth: before.match(/<g fill/g).length };
}

export async function strokesOf(file) {
  const { colour, grain, fills, underTooth } = await coloursOf(file);
  const lines = [SKYLINE, HILLS, WOODS].map((line) => Float32Array.from({ length: W }, (_, x) => (at(line, (x + .5) * UNIT) - TOP) / UNIT));
  const [sky, hills, woods] = lines;

  // What hangs together. Bare paper is cut along the sky's end, or the snow would be one with the sky
  const root = new Uint32Array(W * H);
  const find = (i) => { while (root[i] !== i) { root[i] = root[root[i]]; i = root[i]; } return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a < b) root[b] = a; else root[a] = b; };
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    root[i] = i;
    if (x && colour[i] === colour[i - 1] && (colour[i] || y < sky[x] === y < sky[x - 1])) join(i, i - 1);
    if (y && colour[i] === colour[i - W] && (colour[i] || y < sky[x] === y - 1 < sky[x])) join(i, i - W);
  }
  const strokes = [], map = new Uint16Array(W * H), numbers = new Map();
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const r = find(i);
    let n = numbers.get(r);
    if (n === undefined) {
      numbers.set(r, (n = strokes.length));
      strokes.push({ c: colour[i], size: 0, x: 0, y: 0, box: [x, y, x, y], lies: [0, 0, 0, 0] });
    }
    const s = strokes[n];
    s.size++; s.x += x; s.y += y;
    s.box[0] = Math.min(s.box[0], x); s.box[2] = Math.max(s.box[2], x); s.box[3] = y;
    s.lies[y >= woods[x] ? 3 : y < sky[x] ? 0 : y < hills[x] ? 1 : 2]++;
    map[i] = n;
  }
  if (strokes.length >= NONE) throw new Error(`Too many strokes for their map: ${strokes.length}`);

  const colours = [PAPER, ...fills.map(hex)];
  for (const s of strokes) {
    s.x = s.x / s.size * UNIT; s.y = s.y / s.size * UNIT + TOP;
    s.box = s.box.map((v, k) => v * UNIT + (k % 2) * TOP);
    s.size *= UNIT * UNIT;
    s.isBare = !s.c;
    s.plane = strayTo(s) ?? s.lies.indexOf(Math.max(...s.lies));
    delete s.lies;
  }
  // The line is not so exact as the brush: a sliver of paper it cuts off from the snow is the snow's own, or by night a dark rim lies along it
  for (let x = 0; x < W; x++) {
    const under = Math.ceil(sky[x]) * W + x, snow = strokes[map[under]], sliver = strokes[map[under - W]];
    if (sliver.isBare && sliver.size < 100 && snow.isBare && snow.plane === 1) sliver.plane = 1;
  }
  for (const s of strokes) {
    // By day: its colour, how light and how strong that is, and of what hue
    s.day = colours[s.c]; s.L = s.day[0]; s.C = strengthOf(s.day); s.h = hueOf(s.day);
    s.isCool = !s.isBare && (s.C < .03 || (s.h > 130 && s.h < 280));
    s.hasTooth = s.c > 0 && s.c <= underTooth;
    s.up = at(SKYLINE, s.x) - s.y; // how high over the sky's end
    s.part = partOf(s);
  }
  return { strokes, map, grain };
}

/** The strokes of some planes alone. What is nearer covers the rest of them, and moves on its own: under it they go on a little
    (`under`, in the pictures' points), so that no gap opens at the border. */
export function planeOf({ strokes, map, grain }, planes, under = 0) {
  const own = new Uint16Array(map.length).fill(NONE);
  const isIn = strokes.map((s) => planes.includes(s.plane));
  const isNearer = strokes.map((s) => s.plane > Math.max(...planes));
  let edge = [];
  for (let i = 0; i < map.length; i++) if (isIn[map[i]]) own[i] = map[i];
  if (under) {
    const open = (i) => own[i] === NONE && isNearer[map[i]];
    for (let i = W; i < map.length - W; i++) if (own[i] !== NONE && (open(i - 1) || open(i + 1) || open(i - W) || open(i + W))) edge.push(i);
    for (let step = 0; step < under * FINE; step++) {
      const next = [];
      for (const i of edge) for (const j of [i - W, i - 1, i + 1, i + W]) if (j >= 0 && j < own.length && open(j)) { own[j] = own[i]; next.push(j); }
      edge = next;
    }
  }
  return { strokes, map: own, grain };
}

/* ---------- A brush's unevenness: the same each time, and long along the painting's slant ---------- */
const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const ease = (t) => t * t * (3 - 2 * t);
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j);
  const p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1);
  return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b;
}
const SIN = Math.sin(-.5), COS = Math.cos(-.5);
const brush = (x, y) => {
  const u = (x * COS + y * SIN) / 52, v = (-x * SIN + y * COS) / 13;
  return 1.3 * (noise(u, v) - .5) + .7 * (noise(u * 2.7 + 40, v * 2.7 + 9) - .5);
};

/** Light that falls off, as a brush lays it: `much(x, y)`, 0…1, in `count` flat steps with an uneven edge. A large stroke has then a
    few flat tones, and none runs from one into another. box: the part of the painting it reaches, [left, top, right, bottom]. */
export function stepsOf(much, count, [left, top, right, bottom], rough) {
  const map = new Uint8Array(W * H);
  const [x0, x1] = [left, right].map((x) => Math.round(clamp(x / UNIT, 0, W))), [y0, y1] = [top, bottom].map((y) => Math.round(clamp((y - TOP) / UNIT, 0, H)));
  for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) {
    const x = X * UNIT, y = Y * UNIT + TOP, f = much(x, y);
    if (f > 0) map[Y * W + X] = clamp(Math.floor((f + rough * brush(x, y) * Math.min(1, f * 3)) * count), 0, count - 1);
  }
  return { map, count };
}

/**
 * Paints the strokes.
 * colourOf: (stroke, step) => its colour, [L, a, b] or, thinner than whole, [L, a, b, alpha]; null: the paper is bare
 * paper: the paper's colour, [L, a, b]; without it there is nothing where it is bare
 * tooth: (its colour) => [the grain's colour, how much of it]
 * behind: what the edges stand on, [L, a, b]: it isn't seen, but a picture is saved better with it
 * → a sharp image, WIDTH by HEIGHT
 */
export function paint({ strokes, map, grain }, { colourOf, paper, tooth, steps, behind }) {
  const count = steps?.count ?? 1;
  const known = new Uint8Array(strokes.length * count), plain = new Float32Array(known.length * 4), grained = new Float32Array(known.length * 3);
  const learn = (n, step, k) => {
    known[k] = 1;
    const colour = colourOf(strokes[n], step) ?? paper;
    if (!colour) return;
    const is = rgb(colour), [over, much] = strokes[n].hasTooth && tooth ? tooth(colour) : [colour, 0], other = rgb(over);
    for (let i = 0; i < 3; i++) { plain[k * 4 + i] = is[i]; grained[k * 3 + i] = is[i] + (other[i] - is[i]) * much; }
    plain[k * 4 + 3] = colour[3] ?? 1;
  };
  const out = Buffer.alloc(WIDTH * HEIGHT * 4), empty = rgb(behind);
  for (let y = 0, o = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++, o += 4) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < FINE; j++) for (let i = (y * FINE + j) * W + x * FINE, end = i + FINE; i < end; i++) {
      const n = map[i];
      if (n === NONE) continue;
      const step = steps ? steps.map[i] : 0, k = n * count + step;
      if (!known[k]) learn(n, step, k);
      const thick = plain[k * 4 + 3];
      if (!thick) continue;
      const from = grain[i] ? grained : plain, q = grain[i] ? k * 3 : k * 4;
      r += from[q] * thick; g += from[q + 1] * thick; b += from[q + 2] * thick; a += thick;
    }
    const [R, G, B] = a ? [r / a, g / a, b / a] : empty;
    out[o] = Math.round(R); out[o + 1] = Math.round(G); out[o + 2] = Math.round(B); out[o + 3] = Math.round(a * 255 / (FINE * FINE));
  }
  return sharp(out, { raw: { width: WIDTH, height: HEIGHT, channels: 4 } });
}
