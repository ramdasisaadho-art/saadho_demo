/*
  Makes the pictures of this folder:   node src/playground/donate-page/pages/eyes/made/make.mjs

    within.webp     the woman with closed eyes, by light alone. What the light of the scene (below) leaves dark isn't there at all: the picture is
                    laid on the dark as light is, so that it has no edge, wherever it ends
    soft-….webp     the four photographs of the first screen as one sees them when the eyes are closing (1) and when they have almost closed (2):
                    very small, already blurred, so that the browser only has to enlarge them (nothing is blurred while one scrolls)
*/
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const PHOTOS = join(HERE, '../../../../../../assets/photos');

const SOFT = { winter: 'seva/winter-packet.jpg', annadanam: 'sangha/food-seva.jpg', ashram: 'ashram-courtyard.jpg', monthly: 'pouring.jpg' };
for (const [key, file] of Object.entries(SOFT)) {
  await sharp(join(PHOTOS, file)).resize({ width: 420 }).blur(4).webp({ quality: 82 }).toFile(join(HERE, `soft-${key}-1.webp`));
  await sharp(join(PHOTOS, file)).resize({ width: 240 }).blur(9).webp({ quality: 82 }).toFile(join(HERE, `soft-${key}-2.webp`));
}

// ---------- The woman ----------

const W = 1549;
const H = 1033;
/** The dark she comes out of (--eyes-dark, eyes.css), 0 to 1. A little off does no harm: it only says what counts as no light. */
const DARK = [0x29, 0x1b, 0x11].map((v) => v / 255);

/** Her outline, roughly: hair, face, shawl. */
const HER = '590,225 680,215 735,235 775,285 795,340 805,420 812,520 815,600 830,660 872,725 895,790 908,880 914,1033 215,1033 245,930 290,840 336,772 380,700 392,630 402,560 408,480 430,410 446,355 474,300 510,260 550,235';
const shape = (wider, soft) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon points="${HER}" fill="#fff" stroke="#fff" stroke-width="${wider}" stroke-linejoin="round"/></svg>`))
    .blur(soft)
    .greyscale()
    .raw()
    .toBuffer();
/** Where the light on her ends, and where what is behind her begins to lose its sharpness (past the last of her hair). */
const [outline, sharpTo] = await Promise.all([shape(0, 26), shape(150, 24)]);

const photo = sharp(join(PHOTOS, 'sangha/eyes-closed.jpg')).removeAlpha();
const [near, far] = await Promise.all([photo.clone().raw().toBuffer(), photo.clone().blur(9).raw().toBuffer()]);

/** A light at (x, y) that reaches rx to the sides and ry up and down: 1 in its middle, softly to 0. */
const light = (x, y, rx, ry, power = 1) => (px, py) => {
  const d = Math.min(1, Math.hypot((px - x) / rx, (py - y) / ry));
  return (0.5 + 0.5 * Math.cos(Math.PI * d)) ** power;
};
const onFace = light(780, 390, 420, 430);
const onShawl = light(690, 640, 560, 400);
const behind = light(830, 500, 470, 450, 1.3);
const ferns = light(330, 330, 330, 330, 1.3);
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const her = outline[i] / 255;
    // Nothing reaches the picture's own ends
    const inside = smooth(0, 200, x) * smooth(W, W - 300, x) * smooth(20, 200, y) * smooth(H - 20, H - 330, y);
    const lit = her * Math.min(1.3, 1.26 * onFace(x, y) + 0.7 * onShawl(x, y)) + (1 - her) * (0.74 * behind(x, y) + 0.16 * ferns(x, y));
    const l = lit * inside;
    const s = sharpTo[i] / 255;
    let [r, g, b] = [0, 1, 2].map((k) => (s * near[i * 3 + k] + (1 - s) * far[i * 3 + k]) / 255);
    // A little less colour, and a breath of warmth: a lamp's light, not the day's
    const grey = 0.3 * r + 0.59 * g + 0.11 * b;
    [r, g, b] = [grey + (r - grey) * 0.86, grey + (g - grey) * 0.86, grey + (b - grey) * 0.78];
    const c = [r * 1.05 * l, g * 0.99 * l, b * 0.88 * l];
    // Added to the dark as light is (screen), then written as a colour one sees through
    const seen = c.map((v, k) => 1 - (1 - Math.min(1, v)) * (1 - DARK[k]));
    const alpha = Math.min(1, Math.max(...seen.map((v, k) => (v - DARK[k]) / (1 - DARK[k]))));
    for (let k = 0; k < 3; k++) out[i * 4 + k] = alpha > 0 ? Math.round(255 * Math.min(1, Math.max(0, DARK[k] + (seen[k] - DARK[k]) / alpha))) : 255;
    out[i * 4 + 3] = Math.round(255 * alpha);
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 86, alphaQuality: 100, smartSubsample: true }).toFile(join(HERE, 'within.webp'));
