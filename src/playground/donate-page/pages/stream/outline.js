/*
  The outline of the photographs, from the first screen to the giver's picture, as one line that never breaks: outlineAt(t, place) is a `path()` for
  clip-path, always of the same parts, so that a browser can go from one to the next.

    t       0: the first photograph fills the window;  1: the giver's picture is at rest
    place   what was measured (useFlows.js), in px from the corner of the first screen:
      width, height   the first screen's
      left, top, wide, high, round   the giver's picture, and how round its corners are
      axis            where the stream falls: the place in the photograph where the offering is poured
      way             how far one scrolls from 0 to 1

  From the window's two sides the paper comes in along two soft banks. Between them the photograph runs together to a stream, which stands on the
  giver's picture as something poured stands on what it fills. It grows thin; no more comes from above, the last of it falls, and the surface is still.
*/
const mix = (a, b, t) => a + (b - a) * t;
/** How far t is on its way from a to b, 0 to 1. */
const between = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const soft = (t) => t * t * (3 - 2 * t);
const slowsDown = (t) => 1 - (1 - t) ** 2;
const falls = (t) => t * t;

// When: the banks have come together, the stream is thin and no more comes from above, the last of it has fallen, the surface is still
const GATHERED = 0.5;
const THIN = 0.78;
const FALLEN = 0.93;
const STILL = 0.985;

// Of the stream's height over the picture, how much is the surface drawn up under it
const DRAWN_UP = 0.62;
// Half the breadth of the thin stream, in px
const THREAD = 5;
// How much broader it is above, on each side, as a share of its length: it narrows all the way down, as what is poured does
const NARROWS = 0.09;
// How far over the window what is out of sight begins, in px
const OVER = 160;

export function outlineAt(t, { width, height, left, top, wide, high, round, axis, way }) {
  const over = t * way - OVER;
  const gap = top - height;
  const right = left + wide;
  const foot = top + high;
  const gathers = slowsDown(between(t, 0, GATHERED));
  const thins = soft(between(t, GATHERED * 0.92, THIN));
  const calms = 1 - soft(between(t, FALLEN - 0.05, STILL));

  // The banks: where they leave the window's sides, and where they have come together
  const bank = height - (height + gap * 0.2) * between(t, 0, 0.72) ** 0.92;
  const waist = top - gap * DRAWN_UP * gathers;
  const mouth = mix(waist, over, soft(between(t, GATHERED, THIN)));
  // The upper end of what still falls: out of sight, until no more comes
  const end = t < THIN ? mouth : mix(over, top, falls(between(t, THIN, FALLEN)));

  // The surface: how high and how far to each side it is drawn up
  const settles = soft(between(t, GATHERED * 0.96, THIN + 0.05));
  const swell = mix(gap * DRAWN_UP * gathers, THREAD * 6, settles) * calms;
  const stands = Math.max(end, top - swell);
  const corner = round + (1 - settles) * gap * 0.08;
  const flows = t < THIN;
  const tapers = flows ? stands - end : Math.min(stands - end, OVER);
  const broader = flows ? NARROWS * tapers * (1 - soft(between(t, GATHERED, THIN))) : 0;

  const n = (value) => value.toFixed(1);
  const fall = mouth - bank;
  /** One side, s: -1 the left, 1 the right. open: how far from its middle the stream begins; from: the picture's edge there */
  const side = (s, open, from) => {
    const inner = from - s * corner;
    const room = Math.abs(inner - axis);
    // It is never broader than the picture it stands on
    const half = Math.min(mix(mix(open, wide * 0.17, gathers), THREAD, thins), room) * calms;
    const at = axis + s * half;
    const above = axis + s * (flows ? half + broader : 0);
    // Where the bank and the stream meet they lie in one line
    const leans = ((above - at) * 2) / Math.max(tapers, 1);
    return { above, at, inner, bends: above + leans * 0.5 * (flows ? fall : 0), eases: mix(above, at, 0.66), rises: at + s * mix(room - half, Math.min(room - half, THREAD * 9), settles) };
  };
  const l = side(-1, axis * 0.6, left);
  const r = side(1, (width - axis) * 0.9, right);
  return [
    `M0 0L0 ${n(bank)}`,
    `C0 ${n(bank + 0.6 * fall)} ${n(l.bends)} ${n(bank + 0.5 * fall)} ${n(l.above)} ${n(mouth)}`,
    `L${n(l.above)} ${n(end)}`,
    `C${n(l.eases)} ${n(end + 0.33 * tapers)} ${n(l.at)} ${n(end + 0.66 * tapers)} ${n(l.at)} ${n(end + tapers)}L${n(l.at)} ${n(stands)}`,
    `C${n(l.at)} ${n(mix(stands, top, 0.62))} ${n(mix(l.at, l.rises, 0.38))} ${n(top)} ${n(l.rises)} ${n(top)}L${n(l.inner)} ${n(top)}`,
    `C${n(left + 0.45 * corner)} ${n(top)} ${n(left)} ${n(top + 0.45 * corner)} ${n(left)} ${n(top + corner)}`,
    `L${n(left)} ${n(foot - round)}C${n(left)} ${n(foot - 0.45 * round)} ${n(left + 0.45 * round)} ${n(foot)} ${n(left + round)} ${n(foot)}`,
    `L${n(right - round)} ${n(foot)}C${n(right - 0.45 * round)} ${n(foot)} ${n(right)} ${n(foot - 0.45 * round)} ${n(right)} ${n(foot - round)}`,
    `L${n(right)} ${n(top + corner)}C${n(right)} ${n(top + 0.45 * corner)} ${n(right - 0.45 * corner)} ${n(top)} ${n(r.inner)} ${n(top)}`,
    `L${n(r.rises)} ${n(top)}C${n(mix(r.at, r.rises, 0.38))} ${n(top)} ${n(r.at)} ${n(mix(stands, top, 0.62))} ${n(r.at)} ${n(stands)}`,
    `L${n(r.at)} ${n(end + tapers)}C${n(r.at)} ${n(end + 0.66 * tapers)} ${n(r.eases)} ${n(end + 0.33 * tapers)} ${n(r.above)} ${n(end)}`,
    `L${n(r.above)} ${n(mouth)}`,
    `C${n(r.bends)} ${n(bank + 0.5 * fall)} ${n(width)} ${n(bank + 0.6 * fall)} ${n(width)} ${n(bank)}`,
    `L${n(width)} 0Z`,
  ].join('');
}
