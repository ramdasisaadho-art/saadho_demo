import diyaInk from '#assets/icons/night/diya-ink.svg?url';
import flameInk from '#assets/icons/night/flame-ink.svg?url';
import lotusInk from '#assets/icons/night/lotus-ink.svg?url';

export const PAINTED_SIZES = { full: 1, small: 0.72, tiny: 0.56 };

/**
 * Small paintings in colours of their own, for the dark: what PaintedIcon draws, by the name a page
 * gives (`emblem`, `icon` and `lastIcon` in its MDX). Each has a square artboard. Others are
 * studied in src/studies/night/icons.js.
 */
export const PAINTED_ICONS = {
  'diya-ink': diyaInk,
  'lotus-ink': lotusInk,
  'flame-ink': flameInk,
};

/**
 * Where the flame of a painted lamp stands in it: a box that holds the flame and nothing else, as shares of the
 * artboard, so that it can be lit after its bowl and move by itself (BurningLamp). `wick`: the middle of its foot.
 */
export const FLAMES = {
  'diya-ink': { left: '34%', top: '3%', right: '66%', bottom: '48%', wick: '51%' },
};
