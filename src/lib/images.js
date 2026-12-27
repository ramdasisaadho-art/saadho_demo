import { getEntry } from 'astro:content';

// TODO(perf, high): every picture is sent as it lies in assets/: one size for all screens, and often PNG or SVG. A program page's first
// view asks for 2.2 to 2.5 MB of them; satsang-hero.jpg is 2560 wide (450 KB) on a phone too. Make WebP or AVIF of two or three widths as
// the site builds (astro:assets, getImage), return them as `srcSet` with `width` and `height`, and give each <img> that takes them `sizes`
// (components/Photo.jsx, sections/parts/NightPainting.jsx, sections/Flow/FlowScenes.jsx, sections/Closing/ProgramClosing.jsx). Measured, as WebP at
// the same size: linga-glow-violet 1903 KB to 62, tripundra-mist-dusk 1220 to 79, ardhanarishvara 929 to 81, linga-halo.svg 2404 to 39,
// flow/satsang.png 618 to 35. Look at the soft glows afterwards: they may show bands.
// Every image's address, by its file. Vite serves them, named by their contents, so a changed
// image is never shown from an old copy
const URLS = import.meta.glob('/assets/{photos,paintings,icons}/**/*.{jpg,png,webp,svg}', { eager: true, query: '?url', import: 'default' });

/**
 * An image by its name in assets/images.yaml: { src, alt?, position?, focus?, … }, as the
 * components take a photo or a painting. A name or a file that isn't there stops the build.
 */
export async function imageNamed(name) {
  const entry = await getEntry('images', name);
  if (!entry) throw new Error(`there is no image named "${name}" in assets/images.yaml`);
  const { file, ...about } = entry.data;
  const src = URLS[`/assets/${file}`];
  if (!src) throw new Error(`the image "${name}" is in assets/images.yaml, but its file assets/${file} isn't there`);
  return { src, ...about };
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
