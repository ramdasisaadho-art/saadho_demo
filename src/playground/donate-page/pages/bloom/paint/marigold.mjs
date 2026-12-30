import { along, chance, clamp, clouds, hex, noise, sheet, step, unsteady, wash } from './brush.mjs';

/*
  A marigold from above, as it lies on a leaf: rings of ruffled petals, the outermost first. Each ring is a sheet of its own, so that the flower can open.
*/

/** One petal, from its foot at (0, 0) up: narrow, then wide, its tip in waves. */
function petal({ long, wide, waves, deep, turn }) {
  const out = [];
  const shoulder = long * 0.74;
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    out.push([-wide * (0.16 + 0.34 * Math.sin((t * Math.PI) / 2) ** 0.8), shoulder * t]);
  }
  for (let i = 1; i < 46; i++) {
    const th = Math.PI * (1 - i / 46);
    const s = Math.sin(th);
    const wave = deep * long * (Math.cos(waves * th + turn) * 0.6 + Math.cos((waves * 1.7) * th + turn * 2.3) * 0.4) * Math.sqrt(s);
    out.push([wide * 0.5 * Math.cos(th) * (1 + wave / long), shoulder + (long - shoulder) * s ** 0.75 + wave]);
  }
  for (let i = 22; i >= 0; i--) {
    const t = i / 22;
    out.push([wide * (0.16 + 0.34 * Math.sin((t * Math.PI) / 2) ** 0.8), shoulder * t]);
  }
  return out;
}

export const GOLD = { foot: hex('#a84a10'), low: hex('#cf6d14'), mid: hex('#e8951d'), tip: hex('#f3b431'), rim: hex('#f9cb57') };
export const SAFFRON = { foot: hex('#93380e'), low: hex('#c4560f'), mid: hex('#df7416'), tip: hex('#ec9426'), rim: hex('#f5b04a') };

/**
 * The rings of a marigold, from its outermost to its heart: a list of sheets, `size` px square.
 * r: how far out its outermost petals reach
 */
export async function marigold({ size, r, seed, colours }) {
  const by = chance(seed);
  const mid = size / 2;
  // [how many, foot and tip (shares of r), how wide, how dark]
  const RINGS = [
    { n: 17, foot: 0.3, tip: 1.0, wide: 0.37, dark: 1.05 },
    { n: 16, foot: 0.24, tip: 0.86, wide: 0.34, dark: 0.98 },
    { n: 15, foot: 0.18, tip: 0.72, wide: 0.31, dark: 0.96 },
    { n: 13, foot: 0.12, tip: 0.58, wide: 0.28, dark: 0.96 },
    { n: 11, foot: 0.06, tip: 0.44, wide: 0.25, dark: 1.0 },
    { n: 8, foot: 0.02, tip: 0.3, wide: 0.2, dark: 1.06 },
    { n: 5, foot: 0.0, tip: 0.17, wide: 0.16, dark: 1.14 },
  ];
  const sheets = [];
  for (const [ring, { n, foot, tip, wide, dark }] of RINGS.entries()) {
    const on = sheet(size, size);
    // What the next ring hides of it: its colour goes from its shade there to its light tip
    const hid = ring + 1 < RINGS.length ? (RINGS[ring + 1].tip - foot) / (tip - foot) - 0.1 : 0;
    const start = by() * 7;
    // Laid in an uneven order, as petals lie
    const order = [...Array(n).keys()].sort(() => by() - 0.5);
    for (const i of order) {
      const turned = start + ((i + by.about(0, 0.2)) / n) * Math.PI * 2;
      const long = r * (tip - foot) * by.about(1, 0.07);
      const w = r * wide * by.about(1, 0.16);
      const shape = petal({ long, wide: w, waves: by.about(5.4, 1.2), deep: by.in(0.04, 0.085), turn: by() * 7 });
      const [cos, sin] = [Math.cos(turned), Math.sin(turned)];
      const lean = by.about(0, 0.12);
      const at = ([x, y]) => {
        const lx = x + lean * y;
        const ly = y + foot * r;
        return [mid + lx * cos - ly * sin, mid + lx * sin + ly * cos];
      };
      const back = (X, Y) => {
        const [dx, dy] = [X - mid, Y - mid];
        const ly = -dx * sin + dy * cos - foot * r;
        const lx = dx * cos + dy * sin - lean * ly;
        return [lx / w, ly / long];
      };
      const id = seed * 100 + ring * 20 + i;
      const warm = by.about(0, 0.16);
      const side = by() < 0.5 ? 1 : -1;
      const depth = by.about(dark, 0.08);
      await wash(on, {
        points: unsteady(shape.map(at), r * 0.008, r * 0.1, id),
        seed: id,
        edge: 0.62,
        edgeWide: r * 0.018,
        grain: 0.1,
        colour(x, y) {
          const [u, v] = back(x, y);
          const t = (v - hid) / (1 - hid) + warm + 0.34 * (clouds(u * 3, v * 2, id, 2) - 0.5);
          return along([[-0.12, colours.foot], [0.14, colours.low], [0.42, colours.mid], [0.74, colours.tip], [1.02, colours.rim]], t);
        },
        depth(x, y) {
          const [u, v] = back(x, y);
          // Fine streaks from its foot out, and one side of it in shade
          const streak = noise(u * 17 + 40, v * 1.3, id) - 0.5;
          const shade = clamp(u * side * 1.2 + 0.1, 0, 1);
          // The light comes from the upper left: there it is washed out almost to the paper, and at the lower right it is deep
          const [lx, ly] = [(x - mid) / r, (y - mid) / r];
          const lit = clamp(-(lx * 0.62 + ly * 0.78) * 0.9 + 0.12 * (1 - Math.hypot(lx, ly)), -1, 1);
          const washed = step(0.46, 0.74, clouds(x / (r * 0.3), y / (r * 0.3), seed + 3, 3)) * step(0.35, 0.95, v);
          return depth * (1 + 0.34 * streak * step(1.05, 0.3, v)) * (1 + 0.42 * shade * (1 - 0.5 * v)) * (1 - 0.34 * lit) * (1 - 0.42 * washed);
        },
      });
    }
    sheets.push(on);
  }
  return sheets;
}

/** The green leaves that hold it, seen round it while it is shut. */
export async function calyx({ size, r, seed }) {
  const by = chance(seed);
  const on = sheet(size, size);
  const mid = size / 2;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const turned = ((i + by.about(0, 0.16)) / n) * Math.PI * 2;
    const [long, wide] = [r * by.in(0.5, 0.57), r * 0.2];
    const shape = [];
    for (let k = 0; k <= 30; k++) shape.push([-wide * 0.5 * Math.sin(Math.PI * (k / 30) ** 0.8) ** 0.7, long * (k / 30)]);
    for (let k = 30; k >= 0; k--) shape.push([wide * 0.5 * Math.sin(Math.PI * (k / 30) ** 0.8) ** 0.7, long * (k / 30)]);
    const [cos, sin] = [Math.cos(turned), Math.sin(turned)];
    await wash(on, {
      points: shape.map(([x, y]) => [mid + x * cos - y * sin, mid + x * sin + y * cos]),
      seed: seed + i, edge: 0.6, edgeWide: r * 0.018,
      colour: (x, y) => along([[0.2, hex('#6d8146')], [0.55, hex('#8d9a50')], [0.8, hex('#b3b566')]], clouds(x / (r * 0.2), y / (r * 0.2), seed + i, 3)),
      depth: () => 1,
    });
  }
  return on;
}
