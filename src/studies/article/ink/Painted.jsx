import { useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { letterBoxes } from '#lib/letterBoxes.js';
import '#components/quotation.css';
import './painted.css';

/** How wide the longest line of its words is, as `--says` on the figure: what lies under them can be as wide as they are. `--tall`: how high all it says is, as a share of that. */
function useSaysWidth(figure) {
  useLayoutEffect(() => {
    const el = figure.current;
    const measure = () => {
      const lines = letterBoxes(el.querySelector('.painted__says'));
      if (!lines.length) return;
      const wide = Math.ceil(Math.max(...lines.map(({ right }) => right)) - Math.min(...lines.map(({ left }) => left)));
      el.style.setProperty('--says', `${wide}px`);
      const { paddingTop, paddingBottom } = getComputedStyle(el);
      el.style.setProperty('--tall', ((el.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)) / wide).toFixed(3));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    document.fonts.ready.then(measure);
    return () => watch.disconnect();
  }, [figure]);
}

/**
 * A quotation with strokes of ink round it or under it: what the designs of ?quote= have in common. Its words are set as every quotation's
 * (components/quotation.css) and come up by light as the ink does, once one arrives there.
 * strokes: the ink (Ink.jsx), or (isHere) => ink that has to know when one has come;  size: the role of its words;  the rest: as a design is given it (../ArticlePart.jsx)
 */
export function Painted({ name, strokes, size = 't-statement-m', className, children }) {
  const figure = useRef(null);
  const isHere = useInView(figure);
  useSaysWidth(figure);
  return (
    <figure ref={figure} className={cx('quotation painted', isHere && 'is-here', className)}>
      {typeof strokes === 'function' ? strokes(isHere) : strokes}
      <blockquote className={cx('quotation__says painted__says', size)}>{children}</blockquote>
      {name && <figcaption className="quotation__by painted__by t-label">{name}</figcaption>}
    </figure>
  );
}
