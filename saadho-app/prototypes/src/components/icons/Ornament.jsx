import { cx } from '../../lib/cx.js';
import { ORNAMENTS } from './ornaments.js';
import './ornament.css';

/**
 * An ornament drawn with the logo's brush (ornaments.js, from saadho-animations): the marks
 * between and around words, never a CSS or SVG hairline.
 *   rule-s, rule-m, rule-l   a sign-off under a closing line, in three lengths (48, 72, 120px)
 *   rule-left, rule-right    the two halves of a divider around an emblem, heavy beside it
 *   dot, drop, flame         markers for lists and separators (the flame is gold)
 *   bead                     a rudraksha bead: strung between rule-left and rule-right, or
 *                            down a line as a mala
 *   tripundra                Shiva's three bands of ash and the bindu, under a poem's title
 *                            (72px); painted on, the bindu is put down after the bands
 *
 * name:   which ornament (an unknown name draws nothing)
 * drawn:  left out, it simply stands drawn. true / false lets the parent paint it on: the
 *         brush runs the way it was drawn, or a marker is put down in one touch.
 * stretch: a rule laid along a length the parent measures (a span of days): its width then
 *          follows the parent's CSS while it keeps its own thickness, the brush's taper
 *          drawn out with it. 'down' lays it down a run instead (a thread, a pillar of
 *          light): it fills its parent, a size container (container-type: size) as wide as
 *          the stroke and as tall as the run, and is drawn from the top.
 * It comes at its real size; a parent may size it in CSS (setting its width keeps its
 * proportions, unless stretched). Ink takes the text colour around it; gold is ochre
 * (--ornament-gold). Decorative: it says nothing the words don't.
 */
export function Ornament({ name, drawn, stretch, className }) {
  const ornament = ORNAMENTS[name];
  if (!ornament) return null;
  const { viewBox, draw, inner } = ornament;
  const [, , width, height] = viewBox.split(' ');
  return (
    <svg
      className={cx(
        'ornament',
        stretch === 'down' && 'ornament--down',
        drawn !== undefined && 'ornament--paint',
        drawn && 'is-drawn',
        className,
      )}
      viewBox={viewBox}
      width={width}
      height={height}
      preserveAspectRatio={stretch ? 'none' : undefined}
      data-draw={draw}
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-ornaments.mjs)
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
