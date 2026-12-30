/*
  How a side of the roof folds out on its eave. The eave stays where it is; the edge at the peak goes up, over, and out, on a circle round it. What of that
  circle one sees from where the photograph was taken follows from two lengths in it: from the eave to the hall's middle, and from there up to the peak.
*/

// How steep the roof is, and how far a side goes: past level, so that it hangs a little (degrees)
const STEEP = 29;
const OPEN = 196;
const STEPS = 48;
const rad = (degrees) => (degrees * Math.PI) / 180;

/** The keyframes `name` (its transform, from its own middle of the eave) and `name-under` (from when one sees its underside). hinge: the two ends of its eave */
export function foldsOut(name, [a, b], { middle, peak }) {
  const eave = [b[0] - a[0], b[1] - a[1]];
  const inwards = [middle[0] - (a[0] + b[0]) / 2, middle[1] - (a[1] + b[1]) / 2];
  const upwards = [peak[0] - middle[0], peak[1] - middle[1]];
  const edge = (turned) => [0, 1].map((i) => (inwards[i] * Math.cos(rad(turned))) / Math.cos(rad(STEEP)) + (upwards[i] * Math.sin(rad(turned))) / Math.sin(rad(STEEP)));
  const rest = edge(STEEP);
  const area = eave[0] * rest[1] - eave[1] * rest[0];
  // What takes the eave to itself and the edge from where it rests to where it is now
  const at = (turned) => {
    const now = edge(turned);
    const [p, q, r, s] = [rest[1] / area, -rest[0] / area, -eave[1] / area, eave[0] / area];
    return [eave[0] * p + now[0] * r, eave[1] * p + now[1] * r, eave[0] * q + now[0] * s, eave[1] * q + now[1] * s];
  };
  const frames = Array.from({ length: STEPS + 1 }, (_, i) => ({ share: (i / STEPS) * 100, m: at(STEEP + ((OPEN - STEEP) * i) / STEPS) }));
  const turnedOver = frames.find(({ m }) => m[0] * m[3] - m[1] * m[2] < 0)?.share ?? 100;
  return `@keyframes ${name} { ${frames.map(({ share, m }) => `${share.toFixed(2)}% { transform: matrix(${m.map((v) => v.toFixed(4)).join(', ')}, 0, 0); }`).join(' ')} }
@keyframes ${name}-under { 0%, ${(turnedOver - 0.01).toFixed(2)}% { opacity: 0; } ${turnedOver.toFixed(2)}%, 100% { opacity: 1; } }`;
}
