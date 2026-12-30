import { useId, useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import './names-four.css';

const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** The four gifts of giving: a word in Hindi and its name each, and of one of them what it says. They are pressed, or gone through with the arrows. */
export function NamesFour({ items }) {
  const id = useId();
  const [at, setAt] = useState(0);
  const onKeyDown = (e) => {
    if (!STEPS[e.key]) return;
    e.preventDefault();
    const next = (at + STEPS[e.key] + items.length) % items.length;
    setAt(next);
    e.currentTarget.children[next].focus();
  };
  return (
    <div className="names-four">
      <div className="names-four__words" role="tablist" aria-labelledby="dana-title" onKeyDown={onKeyDown}>
        {items.map(({ title, hindi }, i) => (
          <button
            key={hindi}
            type="button"
            role="tab"
            id={`${id}-${i}`}
            aria-controls={`${id}-${i}-says`}
            aria-selected={i === at}
            tabIndex={i === at ? 0 : -1}
            className={cx('names-four__word', i === at && 'is-on')}
            onClick={() => setAt(i)}
          >
            <span className="names-four__hindi t-title" lang="hi">
              {hindi}
              <BrushLine />
            </span>
            <span className="names-four__name t-heading">{title}</span>
          </button>
        ))}
      </div>
      <div className="names-four__says">
        {items.map(({ hindi, text }, i) => (
          <p key={hindi} role="tabpanel" id={`${id}-${i}-says`} aria-labelledby={`${id}-${i}`} className={cx('t-body', i === at && 'is-on')} inert={i !== at}>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}
