import { useId, useMemo } from 'react';
import { cx } from '#lib/cx.js';
import { stroke } from '#components/ink/brush.js';
import './sign.css';

/** The brush of the quotations (ink/brush.js) is broad. A sign is painted so many times larger than it is seen, and so with finer hairs. */
const FINE = 4;
/** Room round the sign for what the brush leaves outside it, px. */
const OUT = 6;

/** From -1 to 1: always the same for the same place. */
const sway = (seed, i) => {
  const x = Math.sin(seed * 91.7 + i * 47.3) * 9241.37;
  return 2 * (x - Math.floor(x)) - 1;
};

const round = (n) => Math.round(n * 10) / 10;

/** A soft line through some points, as a hand draws it: [x, y] for each of many small steps. */
const softly = (points) => {
  const at = (i) => points[Math.min(points.length - 1, Math.max(0, i))];
  const steps = 16;
  return points.slice(1).flatMap((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return Array.from({ length: steps + (i === points.length - 2 ? 1 : 0) }, (__, k) => {
      const t = k / steps;
      return [0, 1].map((n) => b[n] + 0.5 * t * (c[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n]))));
    });
  });
};

/** Where one is on a line, s from 0 to 1 of its length; and that length. */
const along = (line) => {
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const length = far.at(-1);
  const place = (s) => {
    const i = Math.min(line.length - 1, Math.max(1, far.findIndex((one) => one >= s * length)));
    const t = (s * length - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [0, 1].map((n) => line[i - 1][n] + t * (line[i][n] - line[i - 1][n]));
  };
  return { length, place };
};

/** How broad the brush lies, from its presses, which stand at equal distances along the stroke. */
const pressed = (press) => (s) => {
  const x = Math.min(0.9999, Math.max(0, s)) * (press.length - 1);
  const i = Math.floor(x);
  const t = x - i;
  return press[i] + (press[i + 1] - press[i]) * t * t * (3 - 2 * t);
};

/**
 * One stroke of a sign, as it is painted: its outlines, and the line of its middle, along which it is uncovered. The ink lies three times:
 * thin all over (thin), then in hairs that part as it is used up (body), and dark where the brush was set down (wet).
 */
function paint({ through, press, vein = 0, loose = 0.7, ink = 0.85, dries = 0.45, hair = 2.4, nose = 0.6, ragged = 4 }, seed) {
  const points = through.map(([x, y], i) => [(x + loose * sway(seed, i)) * FINE, (y + loose * sway(seed, i + 40)) * FINE]);
  const heavier = 1 + 0.12 * sway(seed, 80);
  const line = softly(points);
  const { length, place } = along(line);
  const breadth = pressed(press.map((one) => one * FINE * heavier));
  const how = { line: place, length, breadth, hair, nose, ragged, streak: 60 };
  // With a vein the brush is parted, and the paper is seen along its middle
  const laid = (more) => (vein ? [[-1, -vein], [vein, 1]] : [[-1, 1]]).map(([from, to]) => stroke({ ...how, from, to, ...more })).join('');
  return {
    thin: laid({ seed, ink: ink + 0.3, dries: dries + 0.25 }),
    body: laid({ seed: seed + 5, ink: ink * 0.8, dries }),
    wet: laid({ seed: seed + 11, ink: ink * 0.6, dries: dries * 0.4, after: 4 }),
    way: `M${line.filter((_, i) => i % 4 === 0 || i === line.length - 1).map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}`,
    broad: round(Math.max(...press) * FINE * 1.3 + 16),
  };
}

/**
 * A small sign painted with a few strokes, between two parts of an article (../Between.jsx has the others). Each is painted a little
 * differently from the last, and always the same in the same place. It is put down stroke after stroke, along the way the brush went.
 * width, height  its room, px
 * strokes        in the order of the hand:
 *   through        points the brush goes through, px
 *   press          how broad it lies, px, at equal distances from its beginning to its end
 *   vein           how much of its middle is left out, as a share of its breadth
 *   color, deep    two tokens: the ink, and where it is wettest
 *   light          how dense the ink is, 0 to 1
 *   at, takes      when it is begun, and how long it takes, ms
 *   loose          how far the hand may be off, px
 *   ink, dries, hair, nose, ragged  as in ink/brush.js
 * drawn, nth     as a design is given them (../ArticlePart.jsx)
 */
export function Sign({ width, height, strokes, drawn, nth }) {
  const id = `s${useId().replace(/[^\w-]/g, '')}`;
  const painted = useMemo(() => strokes.map((one, i) => paint(one, nth * 7 + i * 3 + 1)), [strokes, nth]);
  const box = [-OUT, -OUT, width + 2 * OUT, height + 2 * OUT].map((one) => one * FINE);
  return (
    <svg className={cx('sign', drawn && 'is-drawn')} width={width + 2 * OUT} height={height + 2 * OUT} viewBox={box.join(' ')} style={{ '--sign-tall': `${height + 2 * OUT}px` }} focusable="false">
      {painted.map(({ thin, body, wet, way, broad }, i) => {
        const { color, deep = color, light = 1, at = 0, takes = 700 } = strokes[i];
        return (
          <g key={i} style={{ '--at': `${at}ms`, '--takes': `${takes}ms` }}>
            <mask id={`${id}-${i}`} maskUnits="userSpaceOnUse" x={box[0]} y={box[1]} width={box[2]} height={box[3]}>
              <path className="sign__way" d={way} pathLength="1" strokeWidth={broad} />
            </mask>
            <g mask={`url(#${id}-${i})`} fill={color}>
              <path d={thin} opacity={light * 0.55} />
              <path d={body} opacity={light * 0.6} />
              <path d={wet} fill={deep} opacity={light * 0.5} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
