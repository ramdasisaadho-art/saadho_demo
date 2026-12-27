/* The talks as a stream through the years, newest first: every year is as long as the next, a month as broad as it has talks. */

const YEAR = 120;
const HEIGHT = 64;
const MONTH = YEAR / 12;
const round = (n) => Math.round(n * 100) / 100;

/** How far along the stream a month begins, from 0 to 1: December first. */
const startOf = (times, key) => (times.findIndex((year) => year.key === key.slice(0, 4)) * 12 + 12 - Number(key.slice(5))) / (times.length * 12);

/** The months there are, each with its place: [{ key, count, at, along }], `along` its middle. */
export const monthsOf = (times) => times.flatMap(({ months }) => months.map((month) => ({ ...month, along: startOf(times, month.key) + 0.5 / (times.length * 12) })));

/** How far along `end` talks have come. */
export function alongOf(times, total, end) {
  if (!end) return 0;
  if (end >= total) return 1;
  const { key, at, count } = times.flatMap(({ months }) => months).find((month) => end <= month.at + month.count);
  return startOf(times, key) + (end - at) / count / (times.length * 12);
}

/** Its shape: { viewBox, bed, deep }: the whole of it, and where the water runs deep. */
export function streamOf(times) {
  const talks = Array(times.length * 12).fill(0);
  for (const { key, count } of monthsOf(times)) talks[Math.round(startOf(times, key) * talks.length)] = count;
  const near = (i) => talks[Math.min(Math.max(i, 0), talks.length - 1)];
  const most = Math.max(...talks);
  const width = times.length * YEAR;
  const banks = talks.map((_, i) => {
    const broad = (near(i - 2) + 2 * near(i - 1) + 3 * near(i) + 2 * near(i + 1) + near(i + 2)) / 9 / most;
    const x = (i + 0.5) * MONTH;
    return { x, y: HEIGHT / 2 + 4.5 * Math.sin(x / 74) + 2 * Math.sin(x / 29), half: 2 + 28 * broad };
  });
  const shape = (share, sinks) => {
    const upper = banks.map(({ x, y, half }) => [x, y + sinks * half - half * share]);
    const lower = banks.map(({ x, y, half }) => [x, y + sinks * half + half * share * 1.1]).reverse();
    return `M0 ${round(banks[0].y)}${through(upper)}L${width} ${round(banks.at(-1).y)}${through(lower)}Z`;
  };
  return { viewBox: `0 0 ${width} ${HEIGHT}`, bed: shape(1, 0), deep: shape(0.42, 0.22) };
}

/** A soft line through points: a curve round each, from the middle before it to the middle after. */
const through = (points) =>
  points.map(([x, y], i) => {
    const [nx, ny] = points[i + 1] ?? [x, y];
    return `${i ? '' : `L${round(x)} ${round(y)}`}Q${round(x)} ${round(y)} ${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
  }).join('');
