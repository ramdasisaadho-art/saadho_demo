/*
  Outlines that become other outlines, for clip-path: points in a box of 60, as many in the one as in the other and in
  the same order, and a polygon whose every point is on its way between them by a number in the CSS (`var(--…)`). So the
  change is one number, and one that is turned round halfway goes back from where it is.
*/
const BOX = 60;
const round = (n) => Math.round(n * 100) / 100;

/** A soft line through a few points, in many small steps. isClosed: it comes round to its start. */
export function curve(points, isClosed = false, steps = 12) {
  const n = points.length;
  const at = (i) => (isClosed ? points[(i + n) % n] : points[Math.min(Math.max(i, 0), n - 1)]);
  const along = [];
  for (let i = 0; i < (isClosed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      along.push([0, 1].map((k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))));
    }
  }
  return isClosed ? along : [...along, at(n - 1)];
}

/** `count` points at even distances along a line, both its ends among them. */
export function along(line, count) {
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  let i = 1;
  return Array.from({ length: count }, (_, k) => {
    const to = (far.at(-1) * k) / (count - 1);
    while (i < line.length - 1 && far[i] < to) i++;
    const t = (to - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [0, 1].map((n) => line[i - 1][n] + t * (line[i][n] - line[i - 1][n]));
  });
}

/** `count` points at even distances round an outline, from its first. */
export const even = (outline, count) => along([...outline, outline[0]], count + 1).slice(0, -1);

/** Of a number in the CSS, the part from `from` to `to`, as a number from 0 to 1 of its own. */
export const part = (number, from, to) => `clamp(0, (${number} - ${from}) * ${round(1 / (to - from))}, 1)`;

/** An upright stroke of the brush, from its top left clockwise: set down round, a little thinner on its way, lifted. */
export const upright = (x, top, foot, width, lean = 0.3) =>
  curve(
    [
      [-0.46, 0.06], [-0.1, 0], [0.38, 0.03], [0.52, 0.11], [0.44, 0.35], [0.42, 0.65], [0.46, 0.91], [0.24, 0.985], [-0.16, 1], [-0.42, 0.94], [-0.42, 0.65], [-0.46, 0.35],
    ].map(([a, b]) => [x + a * width + lean * Math.sin(b * Math.PI), top + b * (foot - top)]),
    true,
  );

/** One coordinate in the CSS: what it is, and what each of the numbers adds to it. */
const inCss = (own, ...adds) => {
  const said = adds.filter(([, by]) => Math.abs(by) >= 0.005).map(([number, by]) => ` + ${number} * ${round((by / BOX) * 100)}%`);
  const start = `${round((own / BOX) * 100)}%`;
  return said.length ? `calc(${start}${said.join('')})` : start;
};

/** A polygon out of points whose coordinates are each a number, or [own, [number in the CSS, how much it adds], …]. */
export const polygon = (points, rule = '') => `polygon(${rule}${points.map((point) => point.map((one) => inCss(...[one].flat(1))).join(' ')).join(', ')})`;

/** The points on their way through several outlines: `from`, then by each [number, outline] on to the next. */
export const through = (from, ...on) =>
  from.map((point, i) => point.map((own, k) => [own, ...on.map(([number, outline], n) => [number, outline[i][k] - (n ? on[n - 1][1] : from)[i][k]])]));
