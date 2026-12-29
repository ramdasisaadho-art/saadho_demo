/*
  Paints the strokes of this page, as masks: `node src/playground/seva-page/pages/brush/strokes/paint.mjs`, from the repository.
  The brush is the one that lays the white stroke under an article's quotations (bigBrush.js): set down round, solid, and dry only where it
  runs out. All strokes of one picture lie on sheets of the same size, so that each layer of the picture has the same box and its mask the
  size `100% 100%`.

  [x, y, width, height] is the stroke's own box on its sheet; full: where along it its ink begins to run out; goes: 'right' or 'left'
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bigStroke } from '../../../../../components/articles/ink/bigBrush.js';

const OUT = fileURLToPath(new URL('.', import.meta.url));
const SHEETS = {
  // Beside the words, and off the screen at the right. Two are set down at the left, two run dry there
  'hero-wide': [[720, 640], 2, [
    { goes: 'right', box: [62, 0, 1000, 186], full: 990, seed: 3, rises: 0.05, before: 24 },
    { goes: 'left', box: [0, 116, 980, 240], full: 760, seed: 12, rises: 0.03, bends: 0.02 },
    { goes: 'right', box: [34, 290, 1000, 226], full: 990, seed: 21, rises: -0.03, before: 26 },
    { goes: 'left', box: [70, 450, 980, 190], full: 720, seed: 30, rises: 0.04, bends: -0.02 },
  ]],
  // From edge to edge of a phone
  'hero-narrow': [[390, 340], 3, [
    { goes: 'right', box: [-120, 0, 524, 106], full: 416, seed: 5, rises: 0.03 },
    { goes: 'left', box: [6, 62, 560, 132], full: 440, seed: 14, rises: 0.03 },
    { goes: 'right', box: [-140, 154, 544, 126], full: 440, seed: 23, rises: -0.02 },
    { goes: 'left', box: [24, 240, 540, 100], full: 410, seed: 32, rises: 0.03 },
  ]],
  // Tan, man and dhan: one there, one back
  'way-1': [[360, 240], 3, [
    { goes: 'right', box: [6, 0, 350, 142], full: 250, seed: 41, rises: 0.03, before: 12 },
    { goes: 'left', box: [10, 98, 346, 142], full: 250, seed: 50, rises: 0.02, before: 12 },
  ]],
  // The second of man goes on for longer: a face is near the left edge there
  'way-2': [[360, 240], 3, [
    { goes: 'right', box: [14, 0, 340, 140], full: 236, seed: 59, rises: 0.02, before: 12 },
    { goes: 'left', box: [0, 94, 352, 146], full: 322, seed: 68, rises: 0.04, before: 12 },
  ]],
  'way-3': [[360, 240], 3, [
    { goes: 'right', box: [2, 0, 348, 146], full: 246, seed: 77, rises: 0.04, before: 12 },
    { goes: 'left', box: [16, 102, 340, 138], full: 240, seed: 86, rises: 0.02, before: 12 },
  ]],
  // The ground of clay, from edge to edge. It is painted twice as large, so that its edges are quiet; on a phone it runs dry off the screen
  'clay-wide': [[2260, 1120], 1, [{ goes: 'right', box: [-280, 0, 2552, 1120], full: 2330, seed: 95, rises: 0.02, bends: 0.01, lifts: 0.1 }]],
  'clay-narrow': [[780, 1800], 1, [{ goes: 'right', box: [-1900, 0, 6000, 1800], full: 5900, seed: 104, rises: 0.01 }]],
  // What goes before the brush as it paints: solid behind it, its hairs in front
  'front-right': [[1000, 640], 1, [{ goes: 'right', box: [-400, -160, 1000, 960], full: 830, seed: 113, lifts: 0.03 }]],
  'front-left': [[1000, 640], 1, [{ goes: 'left', box: [400, -160, 1000, 960], full: 830, seed: 122, lifts: 0.03 }]],
};

/** The paint of a quotation is a breath thinner where its hairs part; a photograph seen through that would be pale there. */
const COVERS = 1.3;

/** How much paint lies at a place of the sheet. */
function placed({ goes, box: [left, top, width, height], ...brush }) {
  const at = bigStroke({ ...brush, width, height, solid: true });
  return (x, y) => {
    const [i, j] = [x - left, y - top];
    if (i < 0 || j < 0 || i > width || j > height) return 0;
    return at(goes === 'left' ? width - i : i, j)[0];
  };
}

async function make(name, [w, h], fine, stroke) {
  const at = placed(stroke);
  const [across, down] = [w * fine, h * fine];
  const pixels = Buffer.alloc(across * down * 4);
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < down; j++) pixels[(j * across + i) * 4 + 3] = Math.round(255 * Math.min(1, COVERS * at((i + 0.5) / fine, (j + 0.5) / fine)));
  }
  const { size } = await sharp(pixels, { raw: { width: across, height: down, channels: 4 } })
    .webp({ quality: 1, alphaQuality: 60, effort: 6 })
    .toFile(`${OUT}${name}.webp`);
  console.log(name, `${Math.round(size / 1024)} KB`);
}

for (const [name, [size, fine, strokes]] of Object.entries(SHEETS)) {
  for (const [i, stroke] of strokes.entries()) await make(strokes.length > 1 ? `${name}-${i + 1}` : name, size, fine, stroke);
}
