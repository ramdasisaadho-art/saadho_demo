import { useId } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { EMBLEMS } from './emblems.js';
import { useBuiltDrawing } from './useBuiltDrawing.js';
import './emblem.css';

const NOT_WATCHED = { current: null };

/**
 * An emblem drawn with the logo's brush (emblems.js, from saadho-animations): one of the
 * four yogas (gyan, bhakti, dhyan, karma) or the five fires (isht, guru, sadhana, sangha,
 * seva). Its ink is painted on, stroke by stroke, then its gold lights; after that it
 * rests. Ink takes the text colour around it; gold is ochre (--emblem-gold).
 *
 * All nine are 54 KB, so a page has the one it shows in its HTML, and none in its script (useBuiltDrawing.js).
 *
 * name:   which emblem (content picks it, and is checked as the site builds)
 * drawn:  when to paint it. Left out, it paints as it comes into view; true / false lets
 *         the parent decide (a step painted once it is reached).
 * Parents size it (the drawing fills its box) and may delay it with --delay. Decorative:
 * the words beside it say what it means.
 */
export const Emblem = (props) => <EmblemOf key={props.name} {...props} />;

function EmblemOf({ name, drawn, className }) {
  // Each drawing paints through its own mask, so two of one emblem never share an id
  const id = `emblem-${useId().replace(/[^\w-]/g, '')}`;
  const { ref, ...paint } = useBuiltDrawing({
    name,
    id,
    built: import.meta.env.SSR ? EMBLEMS[name] : undefined,
    load: () => import('./emblems.js').then((all) => all.EMBLEMS[name]),
  });
  const seen = useInView(drawn === undefined ? ref : NOT_WATCHED, 0.6);
  return (
    <svg
      ref={ref}
      className={cx('emblem', (drawn ?? seen) && 'is-drawn', className)}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-emblems.mjs)
      {...paint}
    />
  );
}
