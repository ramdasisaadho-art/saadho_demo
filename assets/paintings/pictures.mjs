/*
  Makes the pictures that are sent in place of a drawing, in the widths it is seen at. A browser reads a drawing of thousands of strokes in
  one go, and the page stands still meanwhile (linga-halo.svg: 50 to 70 ms, footer-painting.svg in Safari: 40); a picture is unpacked beside
  the page. The drawings stay here: they are what the pictures are made from.
      node assets/paintings/pictures.mjs             all of them, in a few minutes
      node assets/paintings/pictures.mjs linga-halo  one

  linga-halo-1280.avif is linga-halo.svg, 1280 wide. An image of images.yaml that has such pictures beside it is sent as them, with nothing
  said there (src/lib/images.js). To give another one its own, add a line to PICTURES. The footer's are taken by src/footer/FooterScene.jsx.
*/
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));

/*
  The footer's painting in two layers, of one size. A grain of paper lies over it, and the darkest strokes over that; so fine a noise makes
  a picture half as heavy again, or is lost. So the painting goes by itself, and what lies over it without loss: there the grain costs little,
  for it is one tile over and over, and in each of these widths a tile is a whole number of pixels. It stays one only if the sheet it is
  drawn on is a whole number of pixels too, so that is 1050 high, one more than the painting, and the last row is cut off again.
*/
const taller = (svg) => svg.replace('viewBox="0 59 3600 1049" width="3600" height="1049"', 'viewBox="0 59 3600 1050" width="3600" height="1050"');
const GRAIN = '<!-- The paper\'s tooth';
const underGrain = (svg) => `${taller(svg.slice(0, svg.indexOf(GRAIN)))}</svg>`;
const grainAndOver = (svg) => taller(svg.slice(0, svg.indexOf('>') + 1)) + svg.slice(svg.indexOf(GRAIN));
const PAINTING = [3600, 1049];
/** A phone sees half of it, the part round the hall: so cut that `object-position: 71%` frames the half and the whole alike */
const HALF = { left: 0.71 * 1800, width: 1800 };

/**
 * from: the drawing; size: its own; widths: of the pictures
 * quality: as low as it can be with no difference to be seen from close by; lossless: a WebP that keeps everything
 * ground: the colour of a drawing's own paper, where it has one all over: without a layer for what shines through, it is unpacked faster
 * as: another name; change: what is taken of the drawing; part: only so much of its width
 */
const PICTURES = [
  { from: 'linga-halo.svg', ground: '#fdedd0', size: [1612, 976], widths: [640, 1280], quality: 86 },
  { from: 'footer-painting.svg', size: PAINTING, widths: [1440, 2880, 3600], quality: 62, change: underGrain },
  { from: 'footer-painting.svg', as: 'footer-painting-half', size: PAINTING, widths: [1440, 1800], quality: 62, change: underGrain, part: HALF },
  { from: 'footer-painting.svg', as: 'footer-grain', size: PAINTING, widths: [1440, 2880, 3360], lossless: true, change: grainAndOver },
  { from: 'footer-painting.svg', as: 'footer-grain-half', size: PAINTING, widths: [1440, 1680], lossless: true, change: grainAndOver, part: HALF },
];

async function make({ from, ground, as = from.replace(/\.\w+$/, ''), size: [width, height], widths, quality, change = (svg) => svg, part = { left: 0, width }, lossless }) {
  const drawing = Buffer.from(change(readFileSync(join(here, from), 'utf8')));
  // Drawn twice as large, then made smaller: finer edges. The grain at its size, so that every tile is the same
  const fine = lossless ? 1 : 2;
  for (const w of widths) {
    const scale = w / part.width;
    const large = await sharp(drawing, { unlimited: true, density: 72 * fine * scale })
      .extract({ left: Math.round(part.left * fine * scale), top: 0, width: fine * w, height: Math.round(height * fine * scale) })
      .png()
      .toBuffer();
    const picture = sharp(large).resize(w, Math.round(height * scale), { fit: 'fill' });
    if (ground) picture.flatten({ background: ground });
    const name = `${as}-${w}.${lossless ? 'webp' : 'avif'}`;
    const { size } = await (lossless ? picture.webp({ lossless, effort: 6 }) : picture.avif({ quality, effort: 6, tune: 'iq' })).toFile(join(here, name));
    console.log(name, `${(size / 1024).toFixed(0)} KB`);
  }
}

const [only] = process.argv.slice(2);
for (const picture of PICTURES) if (!only || picture.from.startsWith(only)) await make(picture);
