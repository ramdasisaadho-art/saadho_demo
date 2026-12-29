/** The brush's strokes, as masks (strokes/paint.mjs paints them): url(…) for a custom property, by name: 'hero-wide-1'. */
const FILES = import.meta.glob('./strokes/*.webp', { query: '?url', import: 'default', eager: true });
export const stroke = (name) => `url("${FILES[`./strokes/${name}.webp`]}")`;

/** What goes before the brush as it paints, solid behind it, its hairs in front: painted.css asks for them. */
export const FRONTS = { '--front-right': stroke('front-right'), '--front-left': stroke('front-left') };
