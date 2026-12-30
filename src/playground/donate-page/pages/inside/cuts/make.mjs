/*
  Cuts the things out of their photographs, once, after a change in shapes.js:

    node src/playground/donate-page/pages/inside/cuts/make.mjs      (from the repository's root)
*/
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BLANKET, FLAME, GLOW, ROOF, SHELF } from './shapes.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(HERE, '../../../../../../assets');
const WEBP = { quality: 78, alphaQuality: 90, effort: 6 };

/** The shapes as a picture: there where they are, `more` px larger all round, with an edge `soft` px wide. */
const drawn = ([w, h], shapes, more = 0, soft = 0.8) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${shapes.map((points) => `<polygon points="${points.join(' ')}" fill="#fff" stroke="#fff" stroke-linejoin="round" stroke-width="${more * 2}"/>`).join('')}</svg>`,
)).blur(soft).png().toBuffer();
/** blend: 'dest-in' keeps the photograph where they are, 'dest-out' everywhere else. */
const cut = (photo, input, blend) => sharp(photo).ensureAlpha().composite([{ input, blend }]).png().toBuffer();

/** The photograph with holes in it, `wide` px. */
async function open(name, { photo, size }, holes, wide) {
  const out = await cut(photo, await drawn(size, holes), 'dest-out');
  await write(sharp(out).resize(wide), `${name}-open`);
}

/** A part of it alone, cut to its box, which is told in shares of the photograph. */
async function part(name, { photo, size: [w, h] }, shapes, more, scale) {
  const room = more + 3;
  const xs = shapes.flat().map(([x]) => x);
  const ys = shapes.flat().map(([, y]) => y);
  const left = Math.max(0, Math.floor(Math.min(...xs) - room));
  const top = Math.max(0, Math.floor(Math.min(...ys) - room));
  const width = Math.min(w, Math.ceil(Math.max(...xs) + room)) - left;
  const height = Math.min(h, Math.ceil(Math.max(...ys) + room)) - top;
  const out = await cut(photo, await drawn([w, h], shapes, more), 'dest-in');
  await write(sharp(out).extract({ left, top, width, height }).resize(Math.round(width * scale)), name);
  console.log(`    ${name}: box [${[left / w, top / h, width / w, height / h].map((v) => +v.toFixed(5)).join(', ')}]`);
}

async function write(image, name) {
  const { width, height, size } = await image.webp(WEBP).toFile(resolve(HERE, `${name}.webp`));
  console.log(`${name}.webp  ${width} × ${height}  ${Math.round(size / 1024)} KB`);
}

const file = (thing) => ({ ...thing, photo: resolve(ASSETS, thing.photo) });

const blanket = file(BLANKET);
await open('blanket', blanket, blanket.holes, 1600);
await part('blanket-cloth', blanket, blanket.holes, 1.5, 0.75);
// What he stands on goes on below the photograph, out of focus and into the dark: its last strip, drawn out downwards
{
  const [w, h] = [400, 480];
  const strip = await sharp(blanket.photo).extract({ left: 0, top: 925, width: 1600, height: 142 }).flip().resize(w, h, { fit: 'fill' }).blur(52).modulate({ saturation: 0.8 }).toBuffer();
  const fall = (id, stops) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="${id}" x2="0" y2="1">${stops.map(([at, colour, alpha]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${alpha}"/>`).join('')}</linearGradient><rect width="${w}" height="${h}" fill="url(#${id})"/></svg>`;
  const dark = await sharp(strip).composite([{ input: Buffer.from(fall('d', [[0, '#15110c', 0.2], [0.16, '#15110c', 0.62], [0.42, '#15110c', 0.88], [1, '#15110c', 1]])) }]).png().toBuffer();
  await write(sharp(dark).ensureAlpha().composite([{ input: Buffer.from(fall('a', [[0, '#fff', 0], [0.06, '#fff', 1]])), blend: 'dest-in' }]), 'blanket-ground');
}

const roof = file(ROOF);
await open('roof', roof, [...roof.sides.map(({ shape }) => shape), roof.top], 2200);
for (const { name, shape } of roof.sides) await part(`roof-${name}`, roof, [shape], 1, 0.8);
await part('roof-top', roof, [roof.top], 1, 0.8);

const books = file(SHELF);
await open('shelf', books, [books.picture], 2200);
await part('shelf-picture', books, [books.picture], 1.5, 1);

// The people of the embrace, without the garden. What of the photograph they are was found by the Mac itself ("lift subject"), and is kept as a picture beside this file
{
  const wide = 1600;
  const photo = sharp(resolve(ASSETS, 'photos/sangha/embrace.jpg')).resize(wide);
  const { data, info } = await photo.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const alpha = await sharp(resolve(HERE, 'embrace-mask.png')).resize(info.width, info.height, { fit: 'fill' }).extractChannel(0).blur(1.1).raw().toBuffer();
  // (a little within its edge, so that no green of the garden comes along)
  for (let i = 0; i < alpha.length; i++) data[i * 4 + 3] = Math.max(0, Math.min(255, (alpha[i] - 96) * 1.9));
  await write(sharp(data, { raw: info }), 'embrace-people');
}

// What lies behind a hole begins small, and one would see past its edges: round it goes on, out of focus, what is at its edges. Nobody in it is touched.
// extendWith: 'mirror' for a garden, 'copy' for a hall;  dark: the colour it goes into further out
async function wider(photo, name, { left, top, right, bottom }, extendWith, dark) {
  const { data, info } = await photo.toBuffer({ resolveWithObject: true });
  const more = await sharp(data).extend({ left, top, right, bottom, extendWith }).toBuffer();
  const [w, h] = [info.width + left + right, info.height + top + bottom];
  // (the picture itself is cut out of the blurred one, softly along its edge)
  const keep = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter>
    <rect x="${left + 26}" y="${top + 26}" width="${info.width - 52}" height="${info.height - 52}" filter="url(#s)"/></svg>`;
  const far = dark ? await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${dark}"/></svg>`))
    .composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="58"/></filter>
      <rect x="${left + 6}" y="${top - 30}" width="${info.width - 12}" height="${info.height + 60}" rx="90" filter="url(#s)"/></svg>`), blend: 'dest-out' }]).png().toBuffer() : null;
  const soft = await sharp(more).blur(34).composite(far ? [{ input: far }] : []).toBuffer();
  const round = await sharp(await sharp(soft).ensureAlpha().toBuffer()).composite([{ input: Buffer.from(keep), blend: 'dest-out' }]).png().toBuffer();
  await write(sharp(more).composite([{ input: round }]), name);
}
await wider(sharp(resolve(ASSETS, 'photos/sangha/embrace.jpg')), 'embrace-wide', { left: 620, top: 900, right: 620, bottom: 60 }, 'mirror');
// The altar at the left of those round the fire isn't in it (left: what is cut off)
{
  const from = 212;
  await wider(sharp(resolve(ASSETS, 'photos/seva/seva-circle.jpg')).extract({ left: from, top: 0, width: 1248 - from, height: 1280 }), 'fire-wide', { left: 420, top: 460, right: 420, bottom: 60 }, 'copy', '#2b1a10');
}

// The glow round the flame's outline, and nothing within it: it grows with the outline, and one goes through it
{
  const xs = FLAME.shape.map(([x]) => x);
  const ys = FLAME.shape.map(([, y]) => y);
  const [left, top] = [Math.min(...xs) - GLOW, Math.min(...ys) - GLOW];
  const [w, h] = [Math.max(...xs) - left + GLOW, Math.max(...ys) - top + GLOW];
  const line = FLAME.shape.map(([x, y]) => `${x - left},${y - top}`).join(' ');
  const drawn = (inside) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">
    ${[1.6, 5, 15].map((blur, i) => `<filter id="b${i}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter>`).join('')}${inside}</svg>`);
  const glow = drawn(`<g fill="none" stroke-linejoin="round"><polygon points="${line}" stroke="#e2611c" stroke-width="26" opacity="0.6" filter="url(#b2)"/>
    <polygon points="${line}" stroke="#ffb24a" stroke-width="9" filter="url(#b1)"/><polygon points="${line}" stroke="#fff1c9" stroke-width="3" filter="url(#b0)"/></g>`);
  const within = drawn(`<polygon points="${line}" fill="#000" stroke="#000" stroke-width="-1" filter="url(#b1)" opacity="0.86"/>`);
  await write(sharp(glow).composite([{ input: within, blend: 'dest-out' }]), 'flame-glow');
}
