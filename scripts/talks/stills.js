import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { parse } from 'yaml';
import { tintOf } from '../../src/lib/tint.js';
import { best } from './stillPick.js';
import { qualityOf } from './stillPick.js';
import { CACHE, frame, seeFaces, smallFrames } from './stillsFrom.js';

/* A picture for each talk, from a still of the film itself, in assets/talks/:

     <slug>.avif          wide, 1280 x 720: a phone's whole width at 3x, and the laptop's large picture
     <slug>-square.avif   square, 360 x 360, cut around the face, for the rows
     faces.json           where that square was cut, for the pages that cut the wide one themselves (src/lib/talks/faces.js)
     tints.json           the colour that stands in the wide one's place until it is there (src/lib/tint.js)

   Of YouTube's three frames the best is chosen (a face, no slide, not dark or blurred); a talk's file
   can say `still: 2` where that chose badly. A picture that is there is left alone, unless --again.
     node scripts/talks/stills.js [slug …] [--again]
     node scripts/talks/stills.js --tints      the colours alone, of all the pictures there are */

const OUT = 'assets/talks';
const FACES = `${OUT}/faces.json`;
const TINTS = `${OUT}/tints.json`;
const WIDE = { width: 1280, height: 720 };
const SQUARE = 360;
const AVIF = { wide: { quality: 38, effort: 4 }, square: { quality: 46, effort: 4 } };

/** The big frame as a 16:9 picture: maxres, else the next size down with its black bars cut off. */
async function bigFrame(id, n) {
  for (const size of ['maxres', 'sd', 'hq']) {
    const bytes = await frame(id, size, n);
    if (!bytes) continue;
    const { width, height } = await sharp(bytes).metadata();
    // sd and hq are 4:3 with black bars above and below the 16:9 picture
    const tall = Math.round((width * 9) / 16);
    if (height > tall + 2) return { size, bytes: await sharp(bytes).extract({ left: 0, top: Math.round((height - tall) / 2), width, height: tall }).toBuffer() };
    return { size, bytes };
  }
  return null;
}

/** Where the square is cut of a wide picture, so that the face is in its middle (the middle of the picture if no face):
    how far along, 0 to 1 of the way there is. */
export function squareAt(face, { width, height } = WIDE) {
  const middle = face ? (face[0] + face[2] / 2) * width : width / 2;
  return Math.min(1, Math.max(0, (middle - height / 2) / (width - height)));
}

async function squareOf(wide, at) {
  const { width, height } = await sharp(wide).metadata();
  return sharp(wide).extract({ left: Math.round(at * (width - height)), top: 0, width: height, height }).resize(SQUARE).avif(AVIF.square).toBuffer();
}

/** Adds what was found of some talks to what is noted of all, { slug: … }, in the order of the names. */
function note(file, found) {
  if (!Object.keys(found).length) return;
  const all = { ...(existsSync(file) && JSON.parse(readFileSync(file, 'utf8'))), ...found };
  const inOrder = Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)));
  writeFileSync(file, `${JSON.stringify(inOrder, null, 2)}\n`);
}

/** Notes the colour of each picture that is there. */
async function noteTints() {
  const slugs = readdirSync(OUT).filter((f) => f.endsWith('.avif') && !f.endsWith('-square.avif')).map((f) => f.slice(0, -'.avif'.length));
  note(TINTS, Object.fromEntries(await Promise.all(slugs.map(async (slug) => [slug, await tintOf(`${OUT}/${slug}.avif`, { short: true })]))));
}

/**
 * Makes the two pictures of each of `talks` ([{ slug, youtube, still? }]), and returns a line of what
 * was chosen for each. Both are written or neither: a talk that fails has no half of a pair.
 */
export async function makeStills(talks) {
  mkdirSync(OUT, { recursive: true });
  await smallFrames(talks.map((t) => t.youtube));
  const seen = seeFaces(talks.map((t) => t.youtube));
  const log = [];
  // In %
  const faces = {};
  const tints = {};
  for (const t of talks) {
    const frames = await Promise.all(seen[t.youtube].map(async (s) => ({ seen: s, quality: await qualityOf(readFileSync(`${CACHE}/${t.youtube}-${s.n}.jpg`)) })));
    const chosen = t.still ? frames.find((f) => f.seen.n === t.still) : best(frames);
    const big = await bigFrame(t.youtube, chosen.seen.n);
    if (!big) { log.push(`${t.slug}: no large frame`); continue; }
    const wide = await sharp(big.bytes).resize(WIDE.width, WIDE.height, { fit: 'cover' }).toBuffer();
    const at = squareAt(chosen.seen.face);
    const pictures = [await sharp(wide).avif(AVIF.wide).toBuffer(), await squareOf(wide, at)];
    writeFileSync(`${OUT}/${t.slug}.avif`, pictures[0]);
    writeFileSync(`${OUT}/${t.slug}-square.avif`, pictures[1]);
    faces[t.slug] = Math.round(at * 100);
    tints[t.slug] = await tintOf(pictures[0], { short: true });
    log.push(`${t.slug}: frame ${chosen.seen.n}${t.still ? ' (asked for)' : ''}${big.size === 'maxres' ? '' : `, only ${big.size} size`}`);
  }
  note(FACES, faces);
  note(TINTS, tints);
  return log;
}

export async function run(argv) {
  if (argv.includes('--tints')) return noteTints();
  const again = argv.includes('--again');
  const only = argv.filter((a) => !a.startsWith('--'));
  const talks = readdirSync('content/talks')
    .filter((f) => f.endsWith('.yaml') && (!only.length || only.includes(f.slice(0, -5))))
    .map((f) => ({ slug: f.slice(0, -5), ...parse(readFileSync(`content/talks/${f}`, 'utf8')) }));
  const todo = talks.filter((t) => again || !existsSync(`${OUT}/${t.slug}.avif`) || !existsSync(`${OUT}/${t.slug}-square.avif`));
  if (!todo.length) return console.log('Every talk has its pictures.');
  console.log(`Looking at the frames of ${todo.length} talks…`);
  console.log((await makeStills(todo)).join('\n'));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
