/*
  Makes footer-sky-paper.svg and footer-sky-shape.svg.
  The first is the paper under the sky of the footer's painting, for where the footer
  comes after the dark (src/footer/painted-footer.css). Its edge is the sky's own first strokes: the
  paper begins under each and runs on down along the brush's slant, so the strokes stand on the dark
  at their tips and on paper at their feet, and no other edge is seen. The second is
  all of that sky, strokes and paper: what is shown of the painting there.
      node assets/paintings/footer-sky-paper.mjs      (needs potrace)
*/
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const PAPER = '#fef2dc'; // --paper-painted
const W = 3600;
const H = 320; // the painting's units: from here down it is paper all across
const SLANT = 1.5; // how far left the brush goes for each step down
const UNDER = 3; // the paper stops this far inside a stroke, so none shows as a rim round it

// Even noise, the same each time
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const noise = (t) => { const i = Math.floor(t), f = t - i, e = f * f * (3 - 2 * f); return hash(i) * (1 - e) + hash(i + 1) * e; };

const { data } = await sharp(readFileSync(join(here, 'footer-painting.svg')), { unlimited: true })
  .extract({ left: 0, top: 0, width: W, height: H }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const stroke = (x, y) => x >= 0 && x < W && y >= 0 && data[(y * W + x) * 4 + 3] > 160;

const paper = new Uint8Array(W * H);
for (let y = 1; y < H; y++) {
  for (let x = 0; x < W; x++) {
    // Each bristle has a slant and a wetness of its own
    const lane = x + SLANT * y;
    const from = Math.round(x + SLANT + (noise(lane / 9) - 0.5) * 2.4 + (noise(y / 14 + 50) - 0.5) * 1.6);
    const above = from >= W ? paper[(y - 1) * W + W - 1] : from >= 0 && paper[(y - 1) * W + from];
    const inside = stroke(x, y) && stroke(x - UNDER, y) && stroke(x + UNDER, y) && stroke(x, y - UNDER) && stroke(x, y + UNDER);
    const foot = y > H * 0.8 + 40 * noise(lane / 22) ;
    paper[y * W + x] = above || inside || foot ? 1 : 0;
  }
}

// The strokes and the paper together, a little wider: outside it nothing of the painting shows (it has
// flecks of grain all over its bare paper, which the dark would show up to the painting's straight top)
const { data: near } = await sharp(Buffer.from(paper.map((p, i) => (p || data[i * 4 + 3] > 160 ? 255 : 0))), { raw: { width: W, height: H, channels: 1 } })
  .blur(2.5).toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
const sky = near.map((v) => (v > 24 ? 1 : 0));

// Softened and cut again, so the bristles leave no teeth
async function draw(name, shape, fill, fine) {
  const soft = await sharp(Buffer.from(shape.map((p) => (p ? 0 : 255))), { raw: { width: W, height: H, channels: 1 } })
    .blur(1.8).toColourspace('b-w').raw().toBuffer();
  const pgm = Buffer.concat([Buffer.from(`P5 ${W} ${H} 255\n`), soft]);
  const traced = execFileSync('potrace', ['-s', '-t', String(fine), '-a', '1.1', '-O', '1', '-u', '1', '-o', '-', '-'], { input: pgm }).toString();
  const d = [...traced.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1].replace(/\s+/g, ' ')).join(' ');
  writeFileSync(join(here, name),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill="${fill}" transform="matrix(1 0 0 -1 0 ${H})" d="${d}"/></svg>\n`);
}

await draw('footer-sky-paper.svg', paper, PAPER, 40);
await draw('footer-sky-shape.svg', sky, '#000', 25);
