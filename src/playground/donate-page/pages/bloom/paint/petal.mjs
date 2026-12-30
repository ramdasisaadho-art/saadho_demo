import { along, clamp, clouds, hex, noise, sheet, step, unsteady, wash } from './brush.mjs';

/*
  A petal of a rose, fallen: broad, with a small dent at its tip and one side curled up a little.
*/
const ROSE = { deep: hex('#7e2229'), low: hex('#a3343a'), mid: hex('#bf5350'), light: hex('#dd8f80'), foot: hex('#efc7a6') };

/** size: of its sheet, square;  turn: how it lies (radians);  slim: how much it is seen from the side (1: from above) */
export async function rosePetal({ size, turn, slim = 0.8, seed }) {
  const on = sheet(size, size);
  const shade = sheet(size, size);
  const long = size * 0.62;
  const wide = long * 0.92 * slim;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = ([u, v]) => {
    const [x, y] = [u * wide * 0.5 + 0.1 * long * Math.sin(v * 2.6), (v - 0.5) * long];
    return [size / 2 + x * cos - y * sin, size / 2 + x * sin + y * cos];
  };
  const back = (X, Y) => {
    const [dx, dy] = [X - size / 2, Y - size / 2];
    const v = (-dx * sin + dy * cos) / long + 0.5;
    return [(dx * cos + dy * sin - 0.1 * long * Math.sin(v * 2.6)) / (wide * 0.5), v];
  };
  // Once round, from its foot: 0 the foot, 0.5 the tip
  const round = () => [...Array(120).keys()].map((i) => {
    const th = (i / 120) * Math.PI * 2;
    const v = 0.5 - 0.5 * Math.cos(th);
    const u = Math.sin(th) * (0.5 + 0.5 * step(-0.1, 0.72, v));
    return at([u, v - 0.045 * Math.exp(-((u / 0.22) ** 2)) * step(0.7, 1, v)]);
  });
  await wash(shade, {
    points: unsteady(round().map(([x, y]) => [x + size * 0.03, y + size * 0.045]), size * 0.01, 30, seed), covers: 0, soft: 1.2, edge: 0.4, edgeWide: 4, seed,
    colour: () => hex('#dccbb8'), depth: () => 0.8,
  });
  await wash(on, {
    points: unsteady(round(), size * 0.008, 34, seed + 2), seed, edge: 0.55, edgeWide: size * 0.012, grain: 0.12,
    colour(x, y) {
      const [u, v] = back(x, y);
      return along([[-0.02, ROSE.foot], [0.16, ROSE.light], [0.42, ROSE.mid], [0.78, ROSE.low], [1.1, ROSE.deep]], v + 0.3 * (clouds(x / (size * 0.16), y / (size * 0.16), seed, 3) - 0.5) + 0.16 * u);
    },
    depth(x, y) {
      const [u, v] = back(x, y);
      const vein = noise(u * 11 * (0.6 + 0.4 * (1 - v)) + 30, v * 1.6, seed) - 0.5;
      return (0.9 + 0.3 * vein) * (1 - 0.5 * step(0.3, -0.75, u) * step(0.2, 0.6, v)) * (1 + 0.25 * step(0.35, 0.9, u));
    },
  });
  // The curled side: a fold of it, lit
  const edgeAt = (v) => Math.sin(Math.acos(1 - 2 * v)) * (0.5 + 0.5 * step(-0.1, 0.72, v));
  const fold = [];
  for (let i = 0; i <= 40; i++) fold.push(at([-edgeAt(0.34 + 0.56 * (i / 40)) * 0.995, 0.34 + 0.56 * (i / 40)]));
  for (let i = 40; i >= 0; i--) fold.push(at([-edgeAt(0.34 + 0.56 * (i / 40)) * 0.995 + 0.2 * Math.sin((Math.PI * i) / 40) ** 1.3, 0.34 + 0.56 * (i / 40)]));
  await wash(on, { points: unsteady(fold, size * 0.004, 30, seed + 4), seed: seed + 4, edge: 0.5, edgeWide: size * 0.01, colour: () => hex('#d98478'), depth: (x, y) => 0.6 + 0.6 * (clouds(x / 30, y / 30, seed, 2) - 0.3) });
  return { on, shade };
}
