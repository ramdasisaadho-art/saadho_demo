/*
  Paints the valley's evening from the footer's painting (assets/paintings/footer-painting.svg): the pictures in ../pictures, and
  ../grounds.js, each moment's ground. The colours are in evening.mjs.
      node src/playground/valley-night/paint/make.mjs                    all of it, in half a minute
      node src/playground/valley-night/paint/make.mjs --look <folder>    only each moment whole, to look at while mixing colours
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { toHex } from './colour.mjs';
import * as evening from './evening.mjs';
import { HEIGHT, paint, planeOf, strokesOf, VIEW, WIDTH } from './strokes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const PICTURES = join(here, '../pictures');
const { colourOf, FLAME, hallLit, lampSteps, MOON, moon, roundIt, star, STARS } = evening;
const MOMENTS = Object.entries({ day: evening.day, late: evening.late, rose: evening.rose, violet: evening.violet, night: evening.night });

/** The planes, from the farthest: which strokes, how far they go on under what is nearer (the clouds drift), and the picture's
    top and bottom (valley-night.css has them too). The bare paper is painted with them, in the moment's ground: so one picture lies
    over another without a gap, and as it comes a colour changes into the next and nothing shines through. */
const PLANES = { sky: { of: [0], under: 24, from: 0, to: 384 }, peaks: { of: [1], under: 2, from: 204, to: 428 }, land: { of: [2, 3], under: 0, from: 264, to: 840 } };
/** What the lamp lights: [left, top, width, height] */
const LAMP = { hall: [1704, 500, 372, 164], glow: [1276, 448, 1176, 392] };
/** How finely each is saved: the night most of all, for one looks at it longest and a dark tone is lost first; what is only passed through less */
const FINE = { day: 60, late: 42, rose: 46, violet: 46, night: 66, lamp: 62, glow: 48 };
const saved = (picture, quality) => picture.avif({ quality, effort: 6, tune: 'iq' });

/** Nothing of it may lie outside what is saved */
async function cut(picture, [left, top, width, height], name) {
  const { data } = await picture.clone().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) {
    const x = i % WIDTH, y = Math.floor(i / WIDTH);
    if (data[i] > 2 && (x < left || x >= left + width || y < top || y >= top + height)) throw new Error(`${name}: something is painted outside its picture, at ${x} ${y}`);
  }
  return picture.extract({ left, top, width, height });
}
const svg = (inner, view = VIEW, width = WIDTH, height = HEIGHT) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${width}" height="${height}">${inner}</svg>`;
const stars = STARS.map((s) => `<path fill="${s[3]}" d="${star(s)}"/>`).join('');
const moonAt = (transform) => `<path transform="${transform}" fill="#eceaf1" d="${moon()}"/>`;
const flame = FLAME.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join('');

const painting = await strokesOf(join(here, '../../../../assets/paintings/footer-painting.svg'));
const steps = lampSteps(), look = process.argv.indexOf('--look');
const { night } = evening;
const hall = async (much = 1) => sharp(await paint(painting, { colourOf: hallLit(much), tooth: night.tooth, steps, behind: night.ground }).composite([{ input: Buffer.from(svg(flame)) }]).png().toBuffer());
const glow = () => paint(painting, { colourOf: roundIt, steps, behind: night.ground });

if (look > 0) {
  const folder = process.argv[look + 1];
  for (const [name, moment] of MOMENTS) {
    const whole = await paint(painting, { colourOf: colourOf(moment), tooth: moment.tooth, behind: moment.ground }).png().toBuffer();
    const lights = name === 'night' ? [{ input: Buffer.from(svg(moonAt(`translate(${MOON.x} ${MOON.y}) scale(${MOON.r})`))) }, { input: await glow().png().toBuffer() }, { input: await (await hall()).png().toBuffer() }] : [];
    const all = [...(name === 'night' ? [{ input: Buffer.from(svg(stars)) }] : []), { input: whole }, ...lights];
    await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 4, background: '#0000' } }).composite(all).png().toFile(join(folder, `${name}-bare.png`));
    await sharp(join(folder, `${name}-bare.png`)).flatten({ background: toHex(moment.ground) }).png().toFile(join(folder, `${name}.png`));
    console.log(name, toHex(moment.ground));
  }
  process.exit();
}

mkdirSync(PICTURES, { recursive: true });
let sum = 0;
const write = async (name, picture, quality) => {
  const { size } = await saved(picture, quality).toFile(join(PICTURES, `${name}.avif`));
  if (!name.startsWith('day')) sum += size;
  console.log(`${name}.avif`, `${(size / 1024).toFixed(1)} KB`);
};
for (const [plane, { of, under, from, to }] of Object.entries(PLANES)) {
  const strokes = planeOf(painting, of, under);
  for (const [name, moment] of MOMENTS) {
    const picture = paint(strokes, { colourOf: colourOf(moment), paper: moment.ground, tooth: moment.tooth, behind: moment.ground });
    await write(`${name}-${plane}`, await cut(picture, [0, from, WIDTH, to - from], `${name}, ${plane}`), FINE[name]);
  }
}
await write('lamp-first', await cut(await hall(.4), LAMP.hall, 'its first light'), FINE.lamp);
await write('lamp-hall', await cut(await hall(), LAMP.hall, 'the hall'), FINE.lamp);
await write('lamp-glow', await cut(glow(), LAMP.glow, 'the glow'), FINE.glow);
// All of them are in the uppermost 240 points
writeFileSync(join(PICTURES, 'stars.svg'), `${svg(stars, '0 59 3600 300', WIDTH, 240)}\n`);
writeFileSync(join(PICTURES, 'moon.svg'), `${svg(moonAt('scale(1)'), '-1.1 -1.1 2.2 2.2', 58, 58)}\n`);
/** The ground as its picture has it: saving can move a colour by a step, and the page and the painting are to be one. */
async function groundOf(name) {
  const [r, g, b] = await sharp(join(PICTURES, `${name}-sky.avif`)).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  return `  ${name}: '#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}',`;
}
const grounds = await Promise.all(MOMENTS.map(([name]) => groundOf(name)));
writeFileSync(join(here, '../grounds.js'), `/* Made by paint/make.mjs: what each moment of the evening stands on, the page's own ground while it lasts. */\nexport const GROUNDS = {\n${grounds.join('\n')}\n};\n`);
console.log(`All but the day: ${(sum / 1024).toFixed(0)} KB`);
