import { clamp, noiseOf, ramp } from '#components/articles/ink/pigment.js';

/* What is painted where an article ends, each by one movement of the hand (Painting.jsx). Sizes are those of the box, px. */

const NONE = [0, 0];
const TURN = 2 * Math.PI;

/** From where the sun is painted, clockwise from three o'clock: low on the left. CSS uncovers it from there (ink-end.css). */
const SETS_OUT = 0.36 * TURN;

/** A sun: a brush as broad as half of it goes round once. Its middle stays whole; outside, the hairs run dry before they are round. */
export const sun = {
  pigment: ['--ochre-soft', '--pigment-gold'],
  draw(width) {
    const noise = noiseOf(52);
    const size = width / 2 - 8;
    return (x, y) => {
      const [a, b] = [x - width / 2, y - width / 2];
      const far = Math.hypot(a, b);
      if (far > size + 8) return NONE;
      // Where it was set down is a curve, as the brush's own tip is, and the hairs at its middle only turn on their place
      const bent = 0.075 * Math.sin((Math.min(1, far / size) * Math.PI) / 2) ** 2 - 0.05 * ramp(far / size, 0.72, 1.02);
      const u = (((Math.atan2(b, a) - SETS_OUT) / TURN - bent + 0.009 * (noise(far / 9, 9) - 0.5) + 0.003 * (noise(far / 1.2, 10) - 0.5)) % 1 + 1) % 1;
      const along = u * TURN * size * 0.7;
      const reach = size * (1 - 0.035 * u) + 5 * (noise(along / 70, 5) - 0.5) + 1.4 * (noise(along / 9, 6) - 0.5);
      const inside = reach - far;
      const holds = 0.3 * noise(far / 13 + 40, along / 330) + 0.4 * noise(far / 3.4 + 90, along / 260) + 0.3 * noise(far / 1.1 + 160, along / 170);
      const out = ramp(far / size, 0.4, 0.9);
      const calm = 0.25 + 0.75 * out;
      const tooth = 0.6 * noise(x / 1.6 + 300, y / 1.6) + 0.4 * noise(x / 4 + 400, y / 4) - 0.5;
      const dry = 0.02 + 0.14 * ramp(far / size, 0.7, 1) + out * (0.2 * ramp(u, 0.45, 0.75) + 0.5 * ramp(u, 0.7, 1.01));
      const lies = ramp(holds + 0.22 * tooth - dry, -0.03, 0.12) * ramp(inside + tooth, -0.6, 0.9);
      const rim = 0.3 * Math.exp(-Math.max(0, inside) / 5) * (1 - u);
      return [lies * (0.72 + 0.16 * calm * (holds - 0.5)), clamp(0.26 + 0.12 * out * (1 - u) + 0.36 * calm * (holds - 0.5) + rim)];
    };
  },
};
