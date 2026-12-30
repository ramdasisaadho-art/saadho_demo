import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { arrives } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import './gifts.css';

/**
 * What giving does in the giver: four words, each with its name, and under them what is said of one. Another is asked for by a press or by the arrow keys; what is
 * said turns by light in one place, which is as high as the longest.
 * items: [{ title, hindi, text }];  labelledBy: the id of what the row is called by
 */
export function Gifts({ items, labelledBy }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  const tabs = useRef([]);
  const last = items.length - 1;
  const onKeyDown = (e) => {
    const to = { ArrowRight: open === last ? 0 : open + 1, ArrowLeft: open === 0 ? last : open - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOpen(to);
    tabs.current[to].focus();
  };
  return (
    <div className="round-gifts">
      <div className="round-gifts__row" role="tablist" aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
        {items.map(({ title, hindi }, i) => (
          <button
            key={title}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`${id}-${i}`}
            className="round-gifts__one"
            aria-selected={i === open}
            aria-controls={`${id}-${i}-says`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
          >
            <span ref={arrives} className="round-gifts__words">
              <span className="round-gifts__hindi t-hindi" lang="hi">{hindi}</span>
              <span className="round-gifts__name t-heading">{title}</span>
              <span className="round-gifts__line">
                <BrushLine />
              </span>
            </span>
          </button>
        ))}
      </div>
      <div ref={arrives} className="round-gifts__says">
        {items.map(({ title, text }, i) => (
          <p key={title} role="tabpanel" id={`${id}-${i}-says`} aria-labelledby={`${id}-${i}`} className={cx('round-gifts__text t-lede', i === open && 'is-on')}>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}
