import { statSync } from 'node:fs';
import { getImage } from 'astro:assets';
import { getEntry } from 'astro:content';
import { tintOf } from './tint.js';

/*
  Every image of assets/, by its name in images.yaml. A page is never sent the file as it lies there, if that is heavier than it need be:
  from each one AVIFs are made, in several widths, as the site is built (and in `make dev` as they are first asked for: imageService.js), and
  the browser takes the one that suits its screen. An editor puts in the best picture there is, large, in any format, and need do nothing else.

  Every browser the site is made for shows AVIF (astro.config.mjs, cssTarget; the talks' pictures and the footer's are only that).
*/

/** The widths they are made in, and each picture's own, which none is wider than. */
const WIDTHS = [320, 480, 720, 960, 1280, 1600, 2048];
/** A width so near the picture's own is left out. */
const NEAR = 0.85;
/** As low as it can be with no difference to be seen from close by; the paintings' glows and mists would show steps sooner than a photograph. */
const QUALITY = { photos: 65, articles: 65, paintings: 72, icons: 65 };
/** A picture of so few bits a pixel is as light as it can be: it is sent as it is. So is a drawing (SVG), unless pictures have been made of it. */
const LIGHT = 0.4;

const FILES = import.meta.glob(['/assets/{photos,articles,paintings,icons}/**/*.{jpg,jpeg,png,webp,avif,svg}', '!/assets/**/*-[0-9]*.avif'], { eager: true, import: 'default' });

// What assets/paintings/pictures.mjs has made of a drawing by hand: linga-halo-1280.avif lies beside linga-halo.svg.
// By the image's file without its ending: [{ width, url }], from the smallest
const MADE = {};
for (const [file, url] of Object.entries(import.meta.glob('/assets/{photos,paintings}/**/*-[0-9]*.avif', { eager: true, query: '?url', import: 'default' }))) {
  const [, image, width] = file.match(/^(.+)-(\d+)\.avif$/) ?? [];
  if (image) (MADE[image] ??= []).push({ width: Number(width), url });
}
for (const pictures of Object.values(MADE)) pictures.sort((a, b) => a.width - b.width);

const srcSetOf = (pictures) => pictures.map(({ url, width }) => `${url} ${width}w`).join(', ');

/** The AVIFs made of a picture: [{ width, url }], from the smallest. more: what else is done with it (imageService.js) */
const avifsOf = (own, quality, more) =>
  Promise.all(
    [...WIDTHS.filter((w) => w < own.width * NEAR), own.width].map(async (width) => ({ width, url: (await getImage({ src: own, width, format: 'avif', quality, ...more })).src })),
  );

/** { src, srcSet?, width, height, tint? } of a file of assets/, whose own picture is `own`. src is the widest there is. */
async function sent(file, own) {
  const { width, height, format } = own;
  const size = { width, height };
  const made = MADE[`/assets/${file.replace(/\.\w+$/, '')}`];
  if (made) return { src: made.at(-1).url, srcSet: srcSetOf(made), ...size };

  const [folder] = file.split('/');
  const tint = folder === 'icons' ? undefined : await tintOf(`./assets/${file}`);
  const { size: bytes } = statSync(`./assets/${file}`);
  if (format === 'svg' || (bytes * 8) / (width * height) < LIGHT) return { src: own.src, ...size, tint };

  const pictures = await avifsOf(own, QUALITY[folder]);
  return { src: pictures.at(-1).url, srcSet: srcSetOf(pictures), ...size, tint };
}

/** Each file once, though many pages ask for it. */
const known = new Map();

/**
 * An image by its name in assets/images.yaml: { name, src, srcSet?, width, height, tint?, alt?, position?, focus?, … }, as the
 * components take a photo or a painting. With a srcSet the <img> says in `sizes` how wide the picture is drawn (where
 * `object-fit: cover` cuts it, wider than its box: coverSizes.js), or the browser takes far too large a one. tint: the calm colour for its
 * place until it is there (tint.js); a picture one sees through, and an icon, have none. A name or a file that isn't there stops the build.
 */
export async function imageNamed(name) {
  const entry = await getEntry('images', name);
  if (!entry) throw new Error(`there is no image named "${name}" in assets/images.yaml`);
  const { file, ...about } = entry.data;
  const own = FILES[`/assets/${file}`];
  if (!own) throw new Error(`the image "${name}" is in assets/images.yaml, but its file assets/${file} isn't there`);
  if (!known.has(file)) known.set(file, sent(file, own));
  return { name, ...(await known.get(file)), ...about };
}

/** Where a painting's subject is ("50% 23%": across, then down), as { x, y }. */
const focusOf = (focus) => {
  const [x, y] = focus.split(' ');
  return { x, y };
};

/** A painting by its name, as the sections take a backdrop: its focus as { x, y }. */
export async function paintingNamed(name) {
  const { focus, ...painting } = await imageNamed(name);
  return { ...painting, ...(focus && { focus: focusOf(focus) }) };
}

/** A photograph by its name. It must say what it shows, for people who can't see it. */
export async function photoNamed(name) {
  const photo = await imageNamed(name);
  if (!photo.alt) throw new Error(`the photo "${name}" needs its alt in assets/images.yaml: what it shows, for people who can't see it`);
  return photo;
}

/**
 * The same photograph printed in one ink on our paper (print.js), to lie where the photo lies: { src, srcSet }. Always AVIFs of our own,
 * however light the file is.
 */
export async function printNamed(name) {
  const { file } = (await getEntry('images', name)).data;
  const own = FILES[`/assets/${file}`];
  const pictures = await avifsOf(own, QUALITY[file.split('/')[0]], { print: true });
  return { src: pictures.at(-1).url, srcSet: srcSetOf(pictures) };
}

/** The images of a section's small tags of one kind (<Photo name="…" />), in order. */
export const picturesIn = (parts, tag, named) => Promise.all(parts.filter((p) => p.is === tag).map((p) => named(p.attrs.name)));
