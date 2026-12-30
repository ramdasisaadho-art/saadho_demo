/*
  Paints the offering of this page anew: node src/playground/donate-page/pages/bloom/paint/make.mjs

    dana-leaf.webp               the leaf, with its shade on the paper, and two petals of a rose on it
    dana-marigold-gold.webp      a flower's rings, one beside the other: the green that holds it, then its petals from the outermost to the heart (Flower.jsx lays
    dana-marigold-saffron.webp   them over each other, and opens them)
*/
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { picture, sheet } from './brush.mjs';
import { peepal } from './leaf.mjs';
import { calyx, GOLD, marigold, SAFFRON } from './marigold.mjs';
import { rosePetal } from './petal.mjs';

const TO = fileURLToPath(new URL('../../../../../../assets/paintings/', import.meta.url));
const save = (image, name) => image.webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(`${TO}${name}.webp`);

/** Pictures of one size, one beside the other. */
async function row(pictures, size) {
  const composite = await Promise.all(pictures.map(async (one, i) => ({ input: await one.png().toBuffer(), left: i * size, top: 0 })));
  return sharp({ create: { width: size * pictures.length, height: size, channels: 4, background: '#0000' } }).composite(composite);
}

const [on, shade] = [sheet(1500, 1300), sheet(1500, 1300)];
await peepal({ from: [1130, 330], to: [220, 1240], bend: 0.09, seed: 3 }).paint(on, shade);
const petals = [];
for (const [x, y, turn, slim, seed] of [[1180, 455, 2.2, 0.85, 4], [405, 850, -0.7, 0.62, 7]]) {
  const petal = await rosePetal({ size: 190, turn, slim, seed });
  petals.push({ input: await picture(petal.on, petal.shade).png().toBuffer(), left: x - 95, top: y - 95 });
}
const whole = await sharp(await picture(on, shade).png().toBuffer()).composite(petals).png().toBuffer();
await save(sharp(whole).extract({ left: 200, top: 30, width: 1280, height: 1260 }), 'dana-leaf');

for (const [name, seed, colours] of [['gold', 5, GOLD], ['saffron', 11, SAFFRON]]) {
  const rings = [await calyx({ size: 460, r: 200, seed: 2 }), ...(await marigold({ size: 460, r: 200, seed, colours }))];
  await save(await row(rings.map((ring) => picture(ring)), 460), `dana-marigold-${name}`);
}
