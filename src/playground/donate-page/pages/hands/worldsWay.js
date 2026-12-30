/*
  From one world to the next, with the hands on each other. A photograph's place in the window is one move, turn and size: a point p of it, counted in
  widths of the photograph, stands at o + m · p, and both are pairs [x, y], counted with as one counts with complex numbers.

  A hand is an arrow from the wrist to the fingers. On the way from one photograph to the next there is one arrow in the window, which goes from where the
  hand of the first lies to where the hand of the second will lie. Each photograph is laid so that its own hand is that arrow: at every moment the two
  hands lie on each other, in place, size and slant, and at both ends a photograph is just as its page has it.
*/
const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const over = ([a, b], [c, d]) => {
  const n = c * c + d * d;
  return [(a * c + b * d) / n, (b * c - a * d) / n];
};
const less = ([a, b], [c, d]) => [a - c, b - d];
const plus = ([a, b], [c, d]) => [a + c, b + d];
const mix = (a, b, t) => a + (b - a) * t;
const within = (v, low, high) => Math.min(high, Math.max(low, v));

// Where on the arrow the two are held together: rather at the fingers than at the wrist
const HELD = 0.55;
// A photograph turns at most this far; what is left of the slant stays between the two hands (in half a circle)
const TURNS_AT_MOST = 0.3;

/** The hand as it lies in the photograph, in widths of it: { c: where it is held, d: from wrist to fingers } */
function handIn([x, y, X, Y], ratio) {
  const wrist = [x, y / ratio];
  const d = less([X, Y / ratio], wrist);
  return { c: plus(wrist, [d[0] * HELD, d[1] * HELD]), d };
}

/** …and in the window, where the photograph is at rest. at: { left, top, width } */
const handAt = ({ c, d }, { left, top, width }) => ({ c: [left + c[0] * width, top + c[1] * width], d: [d[0] * width, d[1] * width] });

const size = ([a, b]) => Math.hypot(a, b);
const slant = ([a, b]) => Math.atan2(b, a);
const arrow = (length, angle) => [length * Math.cos(angle), length * Math.sin(angle)];

/**
 * Where both photographs lie, t of the way from one to the other (0 to 1).
 * from, to: { at: { left, top, width }, ratio, hand: [x, y, x, y] }
 * near:     all of it so much nearer, round the hand
 * Returns { from: { o, m }, to: { o, m }, hand: { c, d } }: hand is the arrow in the window
 */
export function onTheWay(from, to, t, near = 1) {
  const [a, b] = [handIn(from.hand, from.ratio), handIn(to.hand, to.ratio)];
  const [A, B] = [handAt(a, from.at), handAt(b, to.at)];
  // The shorter way round
  let turn = slant(B.d) - slant(A.d);
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const turns = within(turn, -TURNS_AT_MOST * Math.PI, TURNS_AT_MOST * Math.PI);
  const c = [mix(A.c[0], B.c[0], t), mix(A.c[1], B.c[1], t)];
  const length = near * size(A.d) * (size(B.d) / size(A.d)) ** t;
  const lay = (hand, angle) => {
    const m = over(arrow(length, angle), hand.d);
    return { o: less(c, times(m, hand.c)), m };
  };
  const [one, other] = [slant(A.d) + turns * t, slant(B.d) - turns * (1 - t)];
  return { from: lay(a, one), to: lay(b, other), hand: { c, d: arrow(length, mix(one, other, t)) } };
}
