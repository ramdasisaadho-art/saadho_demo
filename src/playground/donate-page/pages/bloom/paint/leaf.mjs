import { along, chance, clamp, clouds, hex, mix, noise, step, unsteady, wash } from './brush.mjs';

/*
  A leaf of the peepal, the tree one sits under: a heart that runs out into a long tip. First a pale wash all over, then a darker one between its veins,
  which are what is left of the first.
*/
const PALE = hex('#d6cd80');
const GREENS = { lit: hex('#a9b056'), green: hex('#83964a'), deep: hex('#5f7c45'), dark: hex('#45633f'), old: hex('#d6a63e') };

/** How wide the blade is at v (0 its foot, 1 its tip), as a share of its length. */
const half = (v) => {
  const t = clamp(v / 0.9);
  const heart = 0.375 * Math.sin(Math.PI * t ** 0.56) ** 0.8;
  const tail = 0.03 * Math.max(1 - v, 0) ** 0.55;
  return mix(heart * (1 - 0.34 * step(0.42, 0.86, v)), tail, step(0.68, 0.86, v));
};
/** At its foot the heart's two lobes reach back past the stalk. */
const lobes = (across, v) => 0.1 * Math.sin(Math.PI * clamp(Math.abs(across) / 0.375) ** 0.8) ** 1.2 * (1 - step(0, 0.34, v));

/**
 * from: where its foot is; to: where its tip is; bend: how far its midrib bows aside, as a share of its length.
 * Returns at(u, v), a place on it (u: -1 its left edge to 1 its right), and paint(on).
 */
export function peepal({ from, to, bend = 0.08, seed = 1 }) {
  const by = chance(seed);
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [dx, dy] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const [nx, ny] = [-dy, dx];
  const bowed = (v) => bend * Math.sin(Math.PI * v) - 0.16 * bend * Math.sin(2 * Math.PI * v);
  const spot = (across, v) => {
    const slope = (bowed(v + 0.01) - bowed(v - 0.01)) / 0.02;
    const k = Math.hypot(1, slope);
    const [ax, ay] = [across / k, (-across * slope) / k];
    const [X, Y] = [(bowed(v) + ax) * long, (v + ay) * long];
    return [from[0] + nx * X + dx * Y, from[1] + ny * X + dy * Y];
  };
  const waves = (side, v) => 1 + 0.035 * Math.sin(v * 23 + side * 2) * step(0, 0.2, v) + 0.03 * (noise(v * 9, side * 5, seed) - 0.5);
  const at = (u, v) => {
    const across = u * half(v) * waves(Math.sign(u), v);
    return spot(across, v - lobes(across, v));
  };

  /** The course of a side vein: from the midrib at v0 out to the edge, rising towards the tip as it goes. t: 0 at the midrib, 1 at the edge. */
  const VEINS = [0.012, 0.075, 0.16, 0.255, 0.345, 0.435, 0.52, 0.6, 0.675, 0.74, 0.8];
  const course = (v0, t) => {
    const rise = v0 < 0.05 ? -0.03 : 0.105 * (1 - v0 * 0.45);
    return v0 + rise * t ** 1.15 + (v0 < 0.05 ? 0 : 0.055) * t ** 3;
  };

  const outline = () => {
    const pts = [];
    for (let i = 0; i <= 200; i++) pts.push(at(1, (i / 200) ** 1.9));
    for (let i = 200; i >= 0; i--) pts.push(at(-1, (i / 200) ** 1.9));
    return pts;
  };

  /** on: the leaf;  shade: the sheet its shade lies on, a glaze */
  async function paint(on, shade) {
    const width = long * 0.0052;
    // The shade it casts on the paper: a thin wash
    await wash(shade, {
      points: unsteady(outline().map(([x, y]) => [x + long * 0.02, y + long * 0.03]), long * 0.012, 90, 12),
      covers: 0, soft: 1.5, edge: 0.5, edgeWide: 7, grain: 0.1, seed: 3,
      colour: (x, y) => along([[0.3, hex('#efdcc0')], [0.7, hex('#dcd0c6')]], clouds(x / 130, y / 130, 44, 3)),
      depth: (x, y) => 0.55 + 0.7 * (clouds(x / 90, y / 90, 45, 3) - 0.35),
    });
    // Its stalk
    const stalk = [];
    for (let i = 0; i <= 30; i++) stalk.push([i / 30, 0.0075 * (1 + 0.5 * (i / 30) ** 4)]);
    const down = (t) => [bowed(0.02) * 0.2 - 0.07 * t ** 1.8, 0.02 - 0.3 * t];
    const line = [...stalk.map(([t, w]) => [t, w]), ...stalk.toReversed().map(([t, w]) => [t, -w])].map(([t, w]) => {
      const [a, v] = down(t);
      const [X, Y] = [(a + w * 0.95) * long, v * long];
      return [from[0] + nx * X + dx * Y, from[1] + ny * X + dy * Y];
    });
    await wash(on, { points: unsteady(line, long * 0.0012, 30, 4), colour: () => hex('#a8893a'), depth: (x, y) => 1.05 + 0.4 * (clouds(x / 30, y / 30, 8, 2) - 0.5), edge: 0.8, edgeWide: 3, seed: 4 });

    // The first wash, pale
    await wash(on, {
      points: outline(), seed: seed + 5, edge: 0.7, edgeWide: 5, grain: 0.12,
      colour: (x, y) => along([[0.3, hex('#e4d28a')], [0.62, PALE]], clouds(x / 160, y / 160, seed, 3)),
      depth: () => 0.86,
    });

    // The second, field by field between the veins
    for (const side of [1, -1]) {
      for (let k = 0; k < VEINS.length; k++) {
        const [a, b] = [VEINS[k], k + 1 < VEINS.length ? VEINS[k + 1] : null];
        const pts = [];
        const gap = 0.0042;
        const n = 26;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const v = course(a, t) + gap * (1.25 - t);
          pts.push(at(side * mix(0.03 + 0.02 * a, 0.985, t), v));
        }
        if (b !== null) {
          const [v1, v2] = [course(a, 1), course(b, 1)];
          // (the first goes round the heart's lobe, which begins at the stalk)
          const [many, bent] = k ? [8, 1] : [40, 2.2];
          for (let i = k ? 1 : 0; i < many; i++) pts.push(at(side * 0.985, mix(k ? v1 : 0.0004, v2, (i / many) ** bent)));
          for (let i = n; i >= 0; i--) {
            const t = i / n;
            const v = course(b, t) - gap * (1.25 - t);
            pts.push(at(side * mix(0.03 + 0.02 * b, 0.985, t), v));
          }
        } else {
          for (let i = 1; i <= 20; i++) pts.push(at(side * 0.95, mix(course(a, 1), 0.995, i / 20)));
          for (let i = 20; i >= 0; i--) pts.push(at(side * 0.12, mix(a + gap, 0.99, i / 20)));
        }
        const id = seed * 40 + k * 2 + (side > 0 ? 1 : 0);
        const tone = by.about(side > 0 ? -0.06 : 0.05, 0.12);
        const mid = pts.reduce(([X, Y], [x, y]) => [X + x / pts.length, Y + y / pts.length], [0, 0]);
        const old = by() < 0.3;
        await wash(on, {
          points: unsteady(pts, long * 0.0022, 40, id), seed: id, covers: 0, edge: 0.55, edgeWide: width * 1.1, grain: 0.13,
          colour(x, y) {
            const pool = clouds(x / 95, y / 95, id, 3);
            const far = Math.hypot(x - mid[0], y - mid[1]) / (long * 0.22);
            const t = pool + tone + 0.22 * (far - 0.5) * side;
            const green = along([[0.24, GREENS.lit], [0.48, GREENS.green], [0.72, GREENS.deep], [0.95, GREENS.dark]], t);
            // Here and there it turns to autumn's ochre
            const turned = old ? step(0.55, 0.8, clouds(x / 70, y / 70, id + 9, 2)) * 0.6 : 0;
            return green.map((v, i) => mix(v, GREENS.old[i], turned));
          },
          depth(x, y) {
            const lit = clamp(((from[0] + to[0]) / 2 - x) * 0.5 + ((from[1] + to[1]) / 2 - y) * 0.9, -long, long) / long;
            return (0.6 + 0.62 * (clouds(x / 60, y / 60, id + 4, 3) - 0.38)) * (1 - 0.75 * lit);
          },
        });
      }
    }
    // The half that is turned from the light, once more
    const dim = [];
    for (let i = 0; i <= 80; i++) dim.push(at(-0.02, i / 80));
    for (let i = 80; i >= 0; i--) dim.push(at(-0.99, i / 80));
    await wash(on, { points: dim, covers: 0, edge: 0, soft: 2, grain: 0.05, seed: 6, colour: () => hex('#cfc99a'), depth: (x, y) => 0.62 + 0.8 * (clouds(x / 120, y / 120, 77, 3) - 0.4) });
    // The midrib's own shade, along one side of it
    const rib = [];
    for (let i = 0; i <= 60; i++) rib.push(spot(0.004 * (1 - i / 60) + 0.0015, 0.01 + (i / 60) * 0.95));
    for (let i = 60; i >= 0; i--) rib.push(spot(0.0095 * (1 - i / 60) + 0.0025, 0.01 + (i / 60) * 0.95));
    await wash(on, { points: rib, covers: 0, edge: 0.2, edgeWide: 2, seed: 9, colour: () => hex('#8a8a45'), depth: () => 0.8 });
  }
  return { at, paint, long };
}
