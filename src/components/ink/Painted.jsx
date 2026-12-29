import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival, useHydrated } from '#lib/hooks.js';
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
 * Whether its words simply stand there: in the built page, before script and without it. Once script is there they wait for the ink, unless they
 * are on the screen already, where nobody may see them go.
 */
function useSaid(figure) {
  const isHydrated = useHydrated();
  const [isSaid, setSaid] = useState(!isHydrated);
  useLayoutEffect(() => {
    if (isSaid && figure.current.getBoundingClientRect().top > window.innerHeight) setSaid(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return isSaid;
}

/**
 * A quotation with strokes of ink round it or under it: what the designs of an article's quotations (?quote=) have in common, and one of them
 * (components/QuotePainting.jsx) stands in a section too. Its words are set as every quotation's (components/quotation.css) and come up by light as
 * the ink does, once one arrives there; who leaps there finds it painted.
 * strokes: the ink (Ink.jsx), or (isHere) => ink that has to know when one has come;  size: the role of its words;  the rest: as a design is given it (ArticleQuote.astro)
 */
export function Painted({ name, strokes, size = 't-statement-m', className, children }) {
  const figure = useRef(null);
  // (As soon as its words are near, for one who scrolls fast)
  const { arrived: isHere, mark } = useArrival(figure, 0.1);
  const isSaid = useSaid(figure);
  useSaysWidth(figure);
  return (
    <figure ref={figure} className={cx('quotation painted', isSaid && 'painted--said', isHere && 'is-here', className)} data-arrived={mark}>
      {typeof strokes === 'function' ? strokes(isHere) : strokes}
      <blockquote className={cx('quotation__says painted__says', size)}>{children}</blockquote>
      {name && <figcaption className="quotation__by painted__by t-label">{name}</figcaption>}
    </figure>
  );
}
