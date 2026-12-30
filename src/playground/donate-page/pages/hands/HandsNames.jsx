import { useCallback, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import './hands-names.css';

/**
 * The names of what one can give to, side by side (under one another where there is room), and one stroke of the brush, which goes from name to name.
 *
 * items: [{ key, title }];  on: the place of the one on show;  onChoose(i, key)
 * ref:   { markAt(at) }: something else moves the stroke along, 1.5 is halfway from the second to the third. Without it, it goes by itself
 */
export function HandsNames({ items, on, label, onChoose, className, ref }) {
  const names = useRef([]);
  const mark = useRef(null);

  const markAt = useCallback((at) => {
    const [a, b] = [names.current[Math.floor(at)], names.current[Math.ceil(at)]];
    if (!a || !b) return;
    const t = at % 1;
    const [left, top, wide, high] = ['offsetLeft', 'offsetTop', 'offsetWidth', 'offsetHeight'].map((side) => a[side] + (b[side] - a[side]) * t);
    mark.current.style.transform = `translate(${left}px, ${top + high}px) scaleX(${wide / 100})`;
    // (under one another, it doesn't go through the words between them)
    mark.current.style.opacity = a.offsetLeft !== b.offsetLeft ? 1 : Math.max(0, Math.abs(2 * t - 1) * 1.6 - 0.6);
  }, []);
  useImperativeHandle(ref, () => ({ markAt }), [markAt]);

  // …and again as the letters come, or the room changes
  useLayoutEffect(() => {
    markAt(on);
    const watch = new ResizeObserver(() => markAt(on));
    watch.observe(names.current[on]);
    return () => watch.disconnect();
  }, [on, items, markAt]);

  return (
    <div className={cx('hands-names', !ref && 'hands-names--goes', className)} role="group" aria-label={label}>
      {items.map(({ key, title }, i) => (
        <button
          key={key}
          ref={(el) => { names.current[i] = el; }}
          type="button"
          className={cx('hands-names__one t-meta', i === on && 'is-on')}
          aria-pressed={i === on}
          onClick={() => onChoose(i, key)}
        >
          {title}
        </button>
      ))}
      <span ref={mark} className="hands-names__mark" aria-hidden="true" />
    </div>
  );
}
