import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import './way-down.css';

/** What scrolls it. */
const scrollerOf = (el) => {
  for (let box = el.parentElement; box; box = box.parentElement) if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  return document.scrollingElement;
};

/** What is left free over a part one is led to: more than the sheet's lines fade out over. */
const OVER = 44;

/**
 * Where one is: 'above' the part, and led down to it; 'there', and led back to the beginning; or, while all of the part is in sight from the
 * beginning on, null: there is nowhere to go.
 */
function placeOf(part, box) {
  const { top, bottom } = part.getBoundingClientRect();
  const seen = box.getBoundingClientRect();
  const upper = seen.height * 0.4;
  const isWhole = bottom - seen.bottom < 12;
  if (isWhole && box.scrollTop < Math.min(upper, (box.scrollHeight - box.clientHeight) / 2 || 1)) return null;
  // (a part that begins high up is above the middle from the first: there only once one has come to it)
  return isWhole || top - seen.top - OVER < Math.min(upper, box.scrollTop) ? 'there' : 'above';
}

/**
 * A word in a sheet's foot that leads down to a part of what scrolls over it, and says how much is in it, "Requirements 16 ⌄"; once one has come there
 * it leads back to the beginning, "The role ⌃". It is gone where all of the part is in sight anyway.
 * from, to: refs to where it all begins, and to the part;  back: the word that leads back
 */
export function WayDown({ from, to, label, count, back, className }) {
  const scroller = useRef(null);
  const [place, setPlace] = useState('above');

  useEffect(() => {
    const part = to.current;
    const box = scrollerOf(part);
    scroller.current = box;
    // (closed, it has no size)
    const tell = () => box.clientHeight && setPlace(placeOf(part, box));
    const sizes = new ResizeObserver(tell);
    sizes.observe(box);
    sizes.observe(part);
    box.addEventListener('scroll', tell, { passive: true });
    return () => {
      sizes.disconnect();
      box.removeEventListener('scroll', tell);
    };
  }, [to]);

  const isThere = place === 'there';

  function go(e) {
    const box = scroller.current;
    const top = isThere ? 0 : box.scrollTop + to.current.getBoundingClientRect().top - box.getBoundingClientRect().top - OVER;
    box.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // By the keyboard or a screen reader one goes on reading there
    if (e.detail === 0) (isThere ? from : to).current.focus({ preventScroll: true });
  }

  return (
    <button type="button" hidden={!place} onClick={go} className={cx('roles-cards-down t-meta', isThere && 'is-there', className)}>
      <Word sign={<PenIcon name="down" />}>
        <span className="t-strong">{label}</span> <span className="roles-cards-down__count">{count}</span>
      </Word>
      <Word sign={<PenIcon name="down" className="roles-cards-down__up" />}>
        <span className="t-strong">{back}</span>
      </Word>
    </button>
  );
}

const Word = ({ sign, children }) => <span className="roles-cards-down__word">{children} {sign}</span>;
