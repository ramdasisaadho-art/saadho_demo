import { useId, useRef } from 'react';
import { cx } from '../../lib/cx.js';
import { useInView } from '../../lib/hooks.js';
import { EMBLEMS } from './emblems.js';
import './emblem.css';

/**
 * An emblem drawn with the logo's brush (emblems.js, from saadho-animations): one of the
 * four yogas (gyan, bhakti, dhyan, karma) or the five fires (isht, guru, sadhana, sangha,
 * seva). When it comes into view its ink is painted on, stroke by stroke, then its gold
 * lights; after that it rests. Ink takes the text colour around it; gold is ochre.
 *
 * name:  which emblem (content picks it; an unknown name draws nothing)
 * Parents size it (the drawing fills its box) and may delay it with --delay, the same
 * stagger a revealed row uses, so it paints as its row arrives. Decorative: the words
 * beside it say what it means.
 */
export function Emblem({ name, className }) {
  const ref = useRef(null);
  const drawn = useInView(ref, 0.6);
  // Each drawing paints through its own mask, so two of one emblem never share an id
  const id = `emblem-${useId().replace(/[^\w-]/g, '')}`;
  const inner = EMBLEMS[name];
  if (!inner) return null;
  return (
    <svg
      ref={ref}
      className={cx('emblem', drawn && 'is-drawn', className)}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-emblems.mjs)
      dangerouslySetInnerHTML={{ __html: inner.replaceAll('__ID__', id) }}
    />
  );
}
