import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import sharpService from 'astro/assets/services/sharp';

/*
  How the pictures the pages are sent are made of those in assets/ (astro.config.mjs, `image`; which ones, in images.js): Astro's own way,
  but each is kept once it is made, in node_modules/.cache/pictures, by what it is made of. `make dev` makes a picture as it is asked for,
  and would make it anew for every page and every reload; so it does once, and never where `make html` has made it already.
  The folder can be deleted at any time.
*/

const KEPT = 'node_modules/.cache/pictures';
/** What an AVIF is made with, beside its quality; anything else here makes all of them anew. iq: for the eye, not for the numbers. */
const AVIF = { effort: 5, tune: 'iq' };

export default {
  ...sharpService,
  async transform(bytes, { src, ...wanted }, config, logger) {
    const name = createHash('sha256').update(JSON.stringify([wanted, AVIF, sharp.versions.aom])).update(bytes).digest('hex').slice(0, 32);
    const file = `${KEPT}/${name}.${wanted.format}`;
    const kept = await readFile(file).catch(() => null);
    if (kept) return { data: kept, format: wanted.format };
    const made = await sharpService.transform(bytes, { src, ...wanted }, { ...config, service: { ...config.service, config: { avif: AVIF } } }, logger);
    // Put in its place whole: two may ask for it at once
    const half = `${file}.${crypto.randomUUID()}`;
    await mkdir(KEPT, { recursive: true });
    await writeFile(half, made.data);
    await rename(half, file);
    return made;
  },
};
