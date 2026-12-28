import diyaBrush from '#assets/icons/night/diya-brush.svg?url';
import flameBrush from '#assets/icons/night/flame-brush.svg?url';
import lotusBrush from '#assets/icons/night/lotus-brush.svg?url';

/**
 * Small paintings in colours of their own, for the dark: what PaintedIcon draws, by the name a page
 * gives (`emblem`, `icon` and `lastIcon` in its MDX). Each has a square artboard. Others are
 * studied in src/studies/night/icons.js.
 */
export const PAINTED_ICONS = {
  // A clay lamp with a tall, cupped flame
  'diya-brush': diyaBrush,
  // A lotus open on the water, a drop of light over it
  'lotus-brush': lotusBrush,
  // Two tongues of flame round the rising sun
  'flame-brush': flameBrush,
};

/**
 * Where the flame of a painted lamp stands in it: a box that holds the flame and nothing else, as shares of the
 * artboard, so that it can be lit after its bowl and move by itself (BurningLamp). `wick`: the middle of its foot.
 */
export const FLAMES = {
  'diya-brush': { left: '24%', top: '3%', right: '75%', bottom: '50.4%', wick: '49%' },
};
