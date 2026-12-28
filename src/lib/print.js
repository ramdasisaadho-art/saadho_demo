import sharp from 'sharp';

/*
  A photograph printed in one ink on the page's paper, so that pictures of every kind look like one family: its darkest is the ink, deep,
  its lightest the bare paper, and between them it is the earth's red. It is made once, as the pictures are (imageService.js), so nothing
  is blended in the browser. For the build, never the browser.
*/

/** The ink from its deepest to the bare paper (--paper-painted in styles/theme.css), and how light the photograph is there. */
const INK = [
  { at: 0, colour: [0x32, 0x12, 0x0b] },
  { at: 0.38, colour: [0x86, 0x46, 0x32] },
  { at: 0.72, colour: [0xd6, 0xa8, 0x86] },
  { at: 1, colour: [0xfe, 0xf2, 0xdc] },
];
/** How light a photograph is on the whole once it is printed; a dark or a pale one is drawn towards it, and no further than this. */
const LIGHT = 0.5;
const FURTHEST = 1.5;

const inkAt = (light) => {
  const i = Math.max(1, INK.findIndex(({ at }) => light <= at));
  const [from, to] = [INK[i - 1], INK[i]];
  const way = (light - from.at) / (to.at - from.at);
  return from.colour.map((c, n) => Math.round(c + (to.colour[n] - c) * way));
};

/** The bytes of a picture, printed, as a PNG. */
export async function printed(bytes) {
  const { data, info } = await sharp(bytes).autoOrient().flatten({ background: '#fff' }).greyscale().normalise({ lower: 1, upper: 98 }).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let sum = 0;
  for (let i = 0; i < data.length; i += channels) sum += data[i];
  const mean = sum / (width * height * 255);
  const bend = Math.min(FURTHEST, Math.max(1 / FURTHEST, Math.log(LIGHT) / Math.log(mean)));
  const inks = Array.from({ length: 256 }, (_, v) => inkAt((v / 255) ** bend));
  const print = Buffer.alloc(width * height * 3);
  for (let i = 0, to = 0; i < data.length; i += channels, to += 3) print.set(inks[data[i]], to);
  return sharp(print, { raw: { width, height, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}
