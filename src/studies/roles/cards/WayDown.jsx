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

/**
 * A word in a sheet's foot that leads down to a part of what scrolls over it, and says how much is in it: "Requirements 8 ⌄". The sign is there for
 * as long as some of that part is still below; once one has come to its end it goes, by light.
 * to: a ref to the part
 */
export function WayDown({ to, label, count, className }) {
  const scroller = useRef(null);
  const [isBelow, setBelow] = useState(true);

  useEffect(() => {
    const part = to.current;
    const box = scrollerOf(part);
    scroller.current = box;
    const tell = () => {
      // (closed, it has no size)
      if (box.clientHeight) setBelow(part.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom > 12);
    };
    const sizes = new ResizeObserver(tell);
    sizes.observe(box);
    sizes.observe(part);
    box.addEventListener('scroll', tell, { passive: true });
    return () => {
      sizes.disconnect();
      box.removeEventListener('scroll', tell);
    };
  }, [to]);

  function go(e) {
    const box = scroller.current;
    const by = to.current.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
    // Already at its beginning: on to its end
    box.scrollTo({ top: Math.abs(by) < 4 ? box.scrollHeight : box.scrollTop + by, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // By the keyboard or a screen reader one goes on reading there
    if (e.detail === 0) to.current.focus({ preventScroll: true });
  }

  return (
    <button type="button" onClick={go} className={cx('roles-cards-down t-meta', isBelow && 'is-below', className)}>
      <span className="t-strong">{label}</span> <span className="roles-cards-down__count">{count}</span>
      <PenIcon name="down" className="roles-cards-down__sign" />
    </button>
  );
}
