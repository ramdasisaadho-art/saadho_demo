import { getEntry } from 'astro:content';
import { tintOf } from './tint.js';

// TODO(perf, high): nearly every picture is sent as it lies in assets/: one size for all screens, and often PNG. A program page's first
// view asks for 2.2 to 2.5 MB of them; satsang-hero.jpg is 2560 wide (450 KB) on a phone too. The way is there: a line in PICTURES of
// assets/paintings/pictures.mjs makes the widths, imageNamed gives them as `srcSet`, and the <img> that takes it says its `sizes`, as
// sections/Closing/ProgramClosing.jsx does (still to do: components/Photo.jsx, sections/parts/NightPainting.jsx, sections/Flow/FlowScenes.jsx).
// Measured, as WebP at the same size: linga-glow-violet 1903 KB to 62, tripundra-mist-dusk 1220 to 79, ardhanarishvara 929 to 81,
// flow/satsang.png 618 to 35. Look at the soft glows afterwards: they may show bands.
// Every image's address, by its file. Vite serves them, named by their contents, so a changed
// image is never shown from an old copy
const URLS = import.meta.glob('/assets/{photos,paintings,icons}/**/*.{jpg,png,webp,svg}', { eager: true, query: '?url', import: 'default' });

// The same image in the widths it is seen at, where assets/paintings/pictures.mjs has made them: linga-halo-1280.avif lies beside
// linga-halo.svg. By the image's file without its ending: [{ width, url }], from the smallest
const SIZED = {};
for (const [file, url] of Object.entries(import.meta.glob('/assets/{photos,paintings}/**/*-[0-9]*.avif', { eager: true, query: '?url', import: 'default' }))) {
  const [, image, width] = file.match(/^(.+)-(\d+)\.avif$/) ?? [];
  if (image) (SIZED[image] ??= []).push({ width: Number(width), url });
}
for (const pictures of Object.values(SIZED)) pictures.sort((a, b) => a.width - b.width);

/** Each image's colour, worked out once: by its file. */
const tints = new Map();
const tintOfFile = (file) => {
  if (!tints.has(file)) tints.set(file, tintOf(`./assets/${file}`));
  return tints.get(file);
};

/**
 * An image by its name in assets/images.yaml: { src, srcSet?, tint?, alt?, position?, focus?, … }, as the
 * components take a photo or a painting. srcSet, where it has been made in several widths (above): the <img> then says
 * in `sizes` how wide it is seen, and src is the widest. tint: the calm colour for its place until it is there (tint.js); a picture
 * one sees through, and an icon, have none. A name or a file that isn't there stops the build.
 */
export async function imageNamed(name) {
  const entry = await getEntry('images', name);
  if (!entry) throw new Error(`there is no image named "${name}" in assets/images.yaml`);
  const { file, ...about } = entry.data;
  const src = URLS[`/assets/${file}`];
  if (!src) throw new Error(`the image "${name}" is in assets/images.yaml, but its file assets/${file} isn't there`);
  const tint = file.startsWith('icons/') ? undefined : await tintOfFile(file);
  const sized = SIZED[`/assets/${file.replace(/\.\w+$/, '')}`];
  if (!sized) return { src, tint, ...about };
  return { src: sized.at(-1).url, srcSet: sized.map(({ width, url }) => `${url} ${width}w`).join(', '), tint, ...about };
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

/** The images of a section's small tags of one kind (<Photo name="…" />), in order. */
export const picturesIn = (parts, tag, named) => Promise.all(parts.filter((p) => p.is === tag).map((p) => named(p.attrs.name)));
