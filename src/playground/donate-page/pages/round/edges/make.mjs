/*
  The brushed edges of the photographs (BrushedPhoto.jsx): the shape one pass of a very broad, dry brush leaves, that a photograph is seen through. It is set down
  a little unevenly at one side, and at the other its hairs leave the paper one after another. As alpha, in the photographs' shape.

    node make.mjs <folder>     writes <name>.pgm there; then, for each: magick <name>.pgm -alpha copy -fill white -colorize 100 <name>.webp
*/
import { writeFileSync } from 'node:fs';
import { clamp, noiseOf, ramp } from '../../../../../components/ink/pigment.js';

const [WIDE, HIGH] = [1040, 800];
// back: it is painted from the right;  tilt: how much further down one end lies than the other, px
const EDGES = {
  a: { seed: 4, tilt: -10 },
  b: { seed: 22, tilt: 9, back: true },
  c: { seed: 41, tilt: 8 },
  d: { seed: 63, tilt: -8 },
};

/** Uneven as the hairs of a brush are: in tufts, in strands, and each by itself. 0 to 1 */
const hairsOf = (noise) => (y, at) => 0.6 * noise(at, y / 90) + 0.26 * noise(at + 50, y / 22) + 0.14 * noise(at + 90, y / 3.8);

function shape({ seed, tilt, back }) {
  const noise = noiseOf(seed);
  const hairs = hairsOf(noise);
  const alpha = Buffer.alloc(WIDE * HIGH);
  for (let row = 0; row < HIGH; row++) {
    for (let column = 0; column < WIDE; column++) {
      const x = back ? WIDE - 1 - column : column;
      const y = row + tilt * (x / WIDE - 0.5) * 2;
      const tooth = noise(x / 2.6, y / 1.6) - 0.5;
      // Where it is set down
      const begins = ramp(x - WIDE * (0.006 + 0.034 * hairs(y, 3)) - 3 * tooth, -2, 4);
      // Where its hairs leave the paper: some soon, some late, and what they leave is broken on the way
      const last = WIDE * (1.0 - 0.13 * hairs(y, 200) ** 1.2);
      const dries = ramp(x, last - WIDE * 0.15, last);
      const ends = ramp(0.2 + 0.8 * noise(x / 120 + 300, y / 3) + 0.35 * tooth - 1.15 * dries, -0.02, 0.2) * ramp(last - x, 0, 14);
      // Its sides are nearly straight; a hair or two goes its own way
      const side = (edge, at) => ramp(edge - HIGH * (0.012 + 0.024 * noise(x / 320, at) + 0.008 * noise(x / 90, at + 30)) - 2.5 * noise(x / 46, at + 60) - 2.5 * tooth, -1.5, 4);
      const lies = begins * ends * side(y, 400) * side(HIGH - y, 500);
      // Well inside it nothing is missing, so that no face has a gap
      const inside = ramp(Math.min(x - 0.09 * WIDE, 0.83 * WIDE - x, y - 0.1 * HIGH, 0.9 * HIGH - y), 0, 40);
      alpha[row * WIDE + column] = Math.round(255 * clamp(lies + (1 - lies) * inside));
    }
  }
  return alpha;
}

for (const [name, edge] of Object.entries(EDGES)) {
  writeFileSync(`${process.argv[2]}/${name}.pgm`, Buffer.concat([Buffer.from(`P5 ${WIDE} ${HIGH} 255\n`), shape(edge)]));
}
