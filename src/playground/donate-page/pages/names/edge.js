/*
  The edge of a photograph that was laid on the paper with a broad brush: along its top and foot it wavers a little, and at its two ends the
  hairs were set down and lifted one by one, some sooner and some later. It is a mask in the photograph's own shape, so a small one and a
  large one have the same edge. The same seed gives the same edge.
*/
const chance = (seed, i) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const smooth = (t) => t * t * (3 - 2 * t);
/** Gently from one place to the next, 0 to 1. */
const drift = (seed, x) => {
  const i = Math.floor(x);
  return chance(seed, i) + (chance(seed, i + 1) - chance(seed, i)) * smooth(x - i);
};
const at = (n) => Math.round(n * 10) / 10;

// How high the room is that it is drawn in (as wide as the shape says), and one hair of the brush
const HIGH = 280;
const HAIR = 4;
// The top and the foot are drawn as far as here from the ends, where the hairs begin
const IN = 22;

/**
 * One end, from the top down, as points [how far in, how far down]. The hairs hold together in tufts, which stop where they like; between
 * two tufts, and here and there within one, the paper is seen for a moment. far: how unevenly they stop
 */
function end(seed, far) {
  const count = HIGH / HAIR;
  const stops = Array.from({ length: count }, (_, i) => {
    const v = Math.abs(((i + 0.5) / count) * 2 - 1);
    const corner = 12 * (1 - Math.sqrt(1 - v ** 10));
    const tuft = 0.72 * drift(seed, i * 0.09) + 0.28 * drift(seed + 5, i * 0.31);
    return 1 + corner + far * tuft;
  });
  return stops.flatMap((stop, i) => {
    const y = i * HAIR;
    const parts = chance(seed + 9, i) > 0.84 ? far * (0.2 + 0.7 * chance(seed + 11, i) ** 2) : 0;
    const next = stops[i + 1] ?? stop;
    return [[stop, y + HAIR * 0.5], ...(parts ? [[(stop + next) / 2, y + HAIR * 0.8], [Math.max(stop, next) + parts, y + HAIR], [(stop + next) / 2, y + HAIR * 1.2]] : [])];
  });
}

/** The top or the foot, from the left, as points [across, how far in]. */
const side = (seed, wide) =>
  Array.from({ length: 41 }, (_, i) => {
    const x = IN + ((wide - 2 * IN) * i) / 40;
    return [x, 3.2 * drift(seed, x * 0.02) + 1.4 * drift(seed + 1, x * 0.12)];
  });

/** The mask as CSS takes it. shape: the photograph's width by its height; seed: which edge */
export function edge(seed, shape) {
  const wide = Math.round(HIGH * shape);
  const points = [
    ...side(seed, wide),
    ...end(seed + 20, 17).map(([x, y]) => [wide - x, y]),
    ...side(seed + 7, wide).map(([x, y]) => [x, HIGH - y]).reverse(),
    ...end(seed + 40, 9).reverse(),
  ];
  const d = `M${points.map(([x, y]) => `${at(x)} ${at(y)}`).join('L')}Z`;
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${wide} ${HIGH}' preserveAspectRatio='none'%3E%3Cpath d='${d}'/%3E%3C/svg%3E")`;
}
