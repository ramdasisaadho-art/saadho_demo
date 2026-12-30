/*
  The brushed edges of the photographs (RoundPhoto… Painted.jsx): each is a few broad strokes of the dry brush, laid beside each other, that a photograph is seen through.
  Set down round at one end, splintered at the other. As alpha, 1040 × 800, so in the photographs' shape.

    node make.mjs <out folder>      writes <name>.pgm for each;  then, for each: magick name.pgm -alpha copy -fill white -colorize 100 name.webp
*/
import { writeFileSync } from 'node:fs';
import { clamp, ramp, strokeOf } from '../../../../../components/ink/pigment.js';

const [WIDE, HIGH] = [1040, 800];
// strokes: [from, to, middle, half its breadth, slope], in parts of the picture;  back: it is painted from the right
const EDGES = {
  a: { seed: 3, strokes: [[0.03, 0.96, 0.2, 0.175, -0.02], [0.0, 0.99, 0.5, 0.2, -0.012], [0.05, 0.93, 0.8, 0.175, -0.016]] },
  b: { seed: 21, back: true, strokes: [[0.05, 0.95, 0.2, 0.175, 0.018], [0.01, 0.985, 0.49, 0.2, 0.01], [0.02, 0.94, 0.79, 0.18, 0.02]] },
  c: { seed: 38, strokes: [[0.06, 0.93, 0.19, 0.165, 0.014], [0.01, 0.98, 0.48, 0.2, 0.016], [0.03, 0.97, 0.8, 0.175, 0.01]] },
  d: { seed: 57, back: true, strokes: [[0.03, 0.97, 0.2, 0.175, -0.014], [0.02, 0.98, 0.51, 0.195, -0.02], [0.06, 0.94, 0.8, 0.17, -0.01]] },
};

const out = process.argv[2];
for (const [name, { seed, back, strokes }] of Object.entries(EDGES)) {
  const brushes = strokes.map(([from, to, middle, half, slope], i) => {
    const lies = strokeOf(seed + i * 7, { hair: 2.6, nose: 0.34, dry: (u) => -0.75 + 1.45 * ramp(u, 0.8, 1.02) });
    return (x, y) => {
      const u = (x / WIDE - from) / (to - from);
      const at = (middle + slope * (u - 0.5) * 2 + 0.008 * Math.sin(u * 5 + i)) * HIGH;
      return clamp(1.9 * lies(u, x - from * WIDE, (y - at) / (half * HIGH), half * HIGH));
    };
  });
  const alpha = Buffer.alloc(WIDE * HIGH);
  for (let y = 0; y < HIGH; y++) {
    for (let x = 0; x < WIDE; x++) {
      const across = back ? WIDE - 1 - x : x;
      // Well inside it there is no gap in the paint: nothing is missing in a face
      const inside = ramp(Math.min(across - 0.1 * WIDE, 0.86 * WIDE - across, y - 0.09 * HIGH, 0.91 * HIGH - y), 0, 46);
      alpha[y * WIDE + x] = Math.round(255 * (1 - (1 - inside) * brushes.reduce((bare, lies) => bare * (1 - lies(across, y)), 1)));
    }
  }
  writeFileSync(`${out}/${name}.pgm`, Buffer.concat([Buffer.from(`P5 ${WIDE} ${HIGH} 255\n`), alpha]));
}
