import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { RowDot } from '#components/icons/RowDot.jsx';
import { useMediaQuery } from '#lib/hooks.js';
import { prefersReducedMotion } from '#lib/motion.js';
import './ease-hands-four.css';

/**
 * The four gifts: the word of the tradition, very large, and its name. What one means comes onto the empty paper under it as one asks for it, and nothing
 * makes room for it or moves; the other three grow pale.
 * Wide, they stand side by side: a mouse asks by being there, and a press keeps it (a second one, or Esc, lets it go). Narrow, they are leafed through, and
 * the one that stands in the middle is the one asked for.
 */
export function EaseHandsFour({ items }) {
  const id = useId();
  const row = useRef(null);
  const isLeafed = useMediaQuery('(width < 1000px)');
  // The one that is kept, and the one a mouse is at
  const [kept, setKept] = useState(null);
  const [near, setNear] = useState(null);
  const open = near ?? kept;
  useMiddle(row, isLeafed, setKept);

  function press(i) {
    if (!isLeafed) setKept(i === kept ? null : i);
    else row.current.children[i].scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'nearest', inline: 'center' });
  }

  return (
    <div className="ease-hands-four" onKeyDown={(e) => e.key === 'Escape' && !isLeafed && setKept(null)}>
      <ul className="ease-hands-four__row no-bar" ref={row} data-one={open === null ? undefined : ''}>
        {items.map(({ title, hindi, text }, i) => (
          <li
            key={title}
            className="ease-hands-gift"
            data-open={i === open ? '' : undefined}
            ref={arrives}
            onPointerEnter={(e) => e.pointerType === 'mouse' && !isLeafed && setNear(i)}
            onPointerLeave={() => setNear(null)}
          >
            <h3>
              <button type="button" className="ease-hands-gift__press" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => press(i)}>
                <span className="ease-hands-gift__hindi t-display" lang="hi">
                  {hindi}
                  <span className="ease-hands-gift__under"><BrushLine /></span>
                  <BrushLine />
                </span>
                <span className="ease-hands-gift__name t-statement-s">{title}</span>
              </button>
            </h3>
            <p className="ease-hands-gift__text t-body" id={`${id}-${i}`}>{text}</p>
          </li>
        ))}
      </ul>
      <div className="ease-hands-four__dots" aria-hidden="true">
        {items.map(({ title }, i) => <span key={title}><RowDot active={i === (open ?? 0)} /></span>)}
      </div>
    </div>
  );
}

/** Which of a row that is leafed through stands in its middle: told once the row is well in sight, and whenever it changes. Off, it is none of them. */
function useMiddle(row, on, tell) {
  const said = useEffectEvent(tell);
  useEffect(() => {
    if (!on) return undefined;
    const el = row.current;
    let isSeen = false;
    function look() {
      if (!isSeen) return;
      const middle = el.scrollLeft + el.clientWidth / 2;
      const away = [...el.children].map((one) => Math.abs(one.offsetLeft + one.offsetWidth / 2 - middle));
      said(away.indexOf(Math.min(...away)));
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        isSeen ||= entry.isIntersecting;
        look();
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    el.addEventListener('scroll', look, { passive: true });
    return () => {
      seen.disconnect();
      el.removeEventListener('scroll', look);
      said(null);
    };
  }, [row, on]);
}
