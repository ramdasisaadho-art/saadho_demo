import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import './glow-amount.css';

const digitsIn = (text) => text.replace(/\D/g, '').length;

/**
 * The amount, very large, in its own light. It is a field: pressed, it can be written over with any other. A long one is set smaller, so that it is
 * always whole.
 *
 * label:  what it is, for screen readers;  field: useGift's `ownField`, whose value is only what was written
 * light:  how much light, 0 to 1. It is never little: the least gift stands in a full light too
 * still:  it is said, not asked: the field is closed, and it stands smaller
 * onLeft: the field was left, empty or not
 */
export function GlowAmount({ label, amount, field, fieldRef, light, still, describedBy, onLeft }) {
  const box = useRef(null);
  const measure = useRef(null);
  const caret = useRef(null);
  const [fit, setFit] = useState(1);
  const shown = amount === null ? '' : rupees(amount).slice(1);

  // As large as the page has room for (measured, at its own size)
  useLayoutEffect(() => {
    const sizes = new ResizeObserver(() => {
      const natural = measure.current.offsetWidth;
      if (natural) setFit(Math.min(1, Number((box.current.offsetWidth / natural).toFixed(3))));
    });
    sizes.observe(box.current);
    sizes.observe(measure.current);
    return () => sizes.disconnect();
  }, []);

  // A comma that comes or goes doesn't move where one writes
  useLayoutEffect(() => {
    if (caret.current === null) return;
    let at = 0;
    for (let seen = 0; at < shown.length && seen < caret.current; at += 1) seen += /\d/.test(shown[at]) ? 1 : 0;
    fieldRef.current?.setSelectionRange(at, at);
    caret.current = null;
  });

  return (
    <div ref={box} className={cx('glow-amount', still && 'is-still')} style={{ '--fit': fit, '--light': light.toFixed(3) }}>
      <span className="glow-amount__light" />
      <span className="glow-amount__light glow-amount__light--more" />
      <span ref={measure} className="glow-amount__measure glow-amount__figure" aria-hidden="true">₹{shown || '0'}</span>
      <label className="glow-amount__figure">
        <span aria-hidden="true">₹</span>
        <span className="glow-amount__own">
          <span aria-hidden="true">{shown || '0'}</span>
          <input
            {...field}
            ref={fieldRef}
            value={shown}
            readOnly={still}
            tabIndex={still ? -1 : undefined}
            aria-label={label}
            aria-describedby={describedBy}
            enterKeyHint="done"
            onFocus={(e) => !still && e.target.select()}
            onBlur={onLeft}
            onChange={(e) => {
              caret.current = digitsIn(e.target.value.slice(0, e.target.selectionStart));
              field.onChange(e);
            }}
          />
        </span>
      </label>
    </div>
  );
}
