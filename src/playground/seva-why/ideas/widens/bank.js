/*
  The river's bank, as watercolour leaves it: where the paint stopped the edge is a little uneven, the paper shows through it in places, and here and there the
  water has crept back. Worked out for a phone and for a laptop, each in its own px, so that the edge is as fine on both. The same every time.
*/

// chance, drift: as components/ink/brush.js has them
const chance = (seed, i) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const smooth = (t) => t * t * (3 - 2 * t);
/** Gently from one place to the next: -1 to 1. */
const drift = (seed, x) => {
  const i = Math.floor(x);
  return 2 * (chance(seed, i) + (chance(seed, i + 1) - chance(seed, i)) * smooth(x - i)) - 1;
};

/** A place on a cubic curve and the way across it, to the water's side. */
const on = ([a, b, c, d], u) => {
  const v = 1 - u;
  const at = (k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k];
  const to = (k) => v * v * (b[k] - a[k]) + 2 * v * u * (c[k] - b[k]) + u * u * (d[k] - c[k]);
  const far = Math.hypot(to(0), to(1));
  return { x: at(0), y: at(1), nx: to(1) / far, ny: -to(0) / far };
};

/** The curve in px, a place every `step`, with how far along it lies. */
function along(curve, step) {
  const fine = Array.from({ length: 801 }, (_, i) => on(curve, i / 800));
  let far = 0;
  let next = 0;
  const places = [];
  fine.forEach((place, i) => {
    if (i) far += Math.hypot(place.x - fine[i - 1].x, place.y - fine[i - 1].y);
    if (far >= next || i === 800) {
      places.push({ ...place, far });
      next = far + step;
    }
  });
  return places;
}

/**
 * One reach's edge: { paper, wet }, each the `d` of a path in a box of 1000 × 1000 that is stretched to the reach. The paper's own edge is dry and clear. The wet one, drawn
 * soft, comes out from under it in places and goes back again, as a wash dries.
 * curve   from the width above (1, 0) to its own (0, …), a cubic: x across the bend, y down the reach
 * across, long   how large the reach is, px;  fine   how large the edge's unevenness is: 1 on a phone
 */
export function edgeOf(curve, { across, long, fine, seed }) {
  const places = along(curve.map(([x, y]) => [x * across, y * long]), 4 * fine);
  const whole = places.at(-1).far;
  const wash = (reach) => {
    const points = places.map(({ x, y, nx, ny, far }) => {
      // At both ends it is where the curve is, so that one reach joins the next however far each has opened
      const held = smooth(Math.min(1, far / (22 * fine), (whole - far) / (22 * fine)));
      const f = far / fine;
      const uneven = 3.2 * drift(seed, f / 52) + 1.2 * drift(seed + 1, f / 16) + 0.5 * drift(seed + 2, f / 5);
      const r = fine * held * (uneven + reach(f));
      return `${Math.round(((x + nx * r) / across) * 1000)} ${Math.round(((y + ny * r) / long) * 1000)}`;
    });
    return `M${points.join('L')}V1006H-160V0Z`;
  };
  return { paper: wash(() => 0), wet: wash((f) => 1 + 6.5 * drift(seed + 3, f / 38) + 1.5 * drift(seed + 4, f / 9)) };
}
