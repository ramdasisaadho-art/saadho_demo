import { fontProviders } from 'astro/config';

/**
 * The site's faces, for `fonts` in astro.config.mjs. Astro fetches the files from Google once (they are kept in node_modules/.astro,
 * for `make dev` in .astro), and serves them with the site; Fonts.astro puts their @font-face rules in every page. A page fetches only
 * the files whose letters it shows. tokens.css (Type) names each by its variable, and says which face stands in till it is there.
 *
 * Only the weights the roles in tokens.css have: a new one is added here too, or the browser draws it from the nearest.
 * All four are under the SIL Open Font License, which each file says of itself.
 */
const face = (name, cssVariable, options) => ({
  provider: fontProviders.google(),
  name,
  cssVariable,
  subsets: ['latin', 'latin-ext'],
  // What stands in is in stand-ins.css, fitted to these. Astro's own would end each list with `serif`, before the face made for Hindi (tokens.css)
  fallbacks: [],
  ...options,
});

// The letters' shapes follow their size (font-optical-sizing in base.css)
const bySize = (from, to) => ({ experimental: { variableAxis: { opsz: [[from, to]] } } });
const serif = (weight, styles) => face('Literata', '--face-serif', { weights: [weight], styles, options: bySize('7', '72') });

export const FACES = [
  // Each weight by itself (Astro puts them together again): asked for at once they are one file, of twice the size
  serif(400, ['normal', 'italic']),
  // A code's digits (forms/form.css)
  serif(500, ['normal']),
  // What is strong among the serif's words: the name of Mahashivratri
  serif(600, ['normal']),
  face('Newsreader', '--face-italic', { weights: [400], styles: ['italic'], options: bySize('6', '72') }),
  face('Plus Jakarta Sans', '--face-sans', { weights: ['400 700'], styles: ['normal'] }),
  // One file, but not one range: what is set at 400 is drawn at 300
  face('Noto Serif Devanagari', '--face-devanagari', { weights: [300, 700], styles: ['normal'], subsets: ['devanagari', 'latin', 'latin-ext'] }),
];
