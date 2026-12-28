import flameTwoTongues from '#assets/marks/flame-two-tongues.svg?raw';
import flameTwoTonguesFile from '#assets/marks/flame-two-tongues.svg?url';
import moonOverWaves from '#assets/marks/moon-over-waves.svg?raw';
import moonOverWavesFile from '#assets/marks/moon-over-waves.svg?url';
import rudrakshaTassel from '#assets/marks/rudraksha-tassel-ink.svg?raw';
import rudrakshaTasselFile from '#assets/marks/rudraksha-tassel-ink.svg?url';

/**
 * The client's marks brushed in gold leaf, traced as vectors from the paintings (by
 * archive/saadho-app/prototypes/scripts/trace-gold-marks.py). By name: with '-gold', the leaf in
 * its own tones; without, the paint as one shape in the colour of the words round it. Ornament
 * lays them inline, so the ink takes the page's colour and the strokes are painted on one by
 * one. Decorative.
 *
 * They are 100 KB, so their paint is in the HTML of the pages that have them and not in the script (useBuiltDrawing.js):
 *   viewBox, width, height, draw   as the file says them (Ornament.jsx, ornamentOf)
 *   svg                            the file's markup while the page is built; undefined in the browser
 *   file                           its address
 */
export const GOLD_MARKS = {
  // A full moon (or the bindu) over two brushed waves, the logo's waves, to set over a title; 102 × 55
  'moon-over-waves-gold': {
    viewBox: '0 0 101.6 54.8', width: '101.6', height: '54.8', draw: 'start',
    svg: import.meta.env.SSR ? moonOverWaves : undefined, file: moonOverWavesFile,
  },
  // In place of the brush's flame: a tall flame of two brushed tongues, the smaller inside the
  // curve of the larger; 10 × 14
  'flame-two-tongues-gold': {
    viewBox: '-17.3 -6.5 111.3 155.9', width: '10', height: '14', draw: 'strokes',
    svg: import.meta.env.SSR ? flameTwoTongues : undefined, file: flameTwoTonguesFile,
  },
  // In place of its bead: a brushed ring, open at its top left, the box's width, with a tassel of
  // three strokes hanging below the box as it hangs below a bead; 10 × 10
  'rudraksha-tassel': {
    viewBox: '-6.4 -9 104.4 104.4', width: '10', height: '10', draw: 'strokes',
    svg: import.meta.env.SSR ? rudrakshaTassel : undefined, file: rudrakshaTasselFile,
  },
};
