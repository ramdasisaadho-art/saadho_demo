import { useId, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useStroke } from './useStroke.js';
import './plain-way.css';

/* Its words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };

/**
 * One way to narrow the list as a few plain words after its name: "Spoken in  हिन्दी  English". Nothing is marked
 * while nothing is chosen. A word pressed has the brush's line, which goes from the one to the next, and a small ×:
 * pressed again, it is taken off. What would leave no talk can't be chosen.
 * way: { key, name, value, options: [{ value, label, lang, count }] };  choose({ [key]: value })
 */
export function PlainWay({ way: { key, name, value, options }, choose }) {
  const id = useId();
  const row = useRef(null);
  useStroke(row, value, STANDS);
  return (
    <div className="plain-way" role="group" aria-labelledby={id}>
      <span className="plain-way__name t-meta" id={id}>{name}</span>
      <ul className="plain-way__row t-body-s" ref={row}>
        {options.filter((option) => option.value).map((option) => {
          const on = option.value === value;
          return (
            <li key={option.value} data-key={option.value} className={cx(on && 'is-on')}>
              <button
                type="button"
                className="plain-way__one stroked-word"
                lang={option.lang}
                aria-pressed={on}
                disabled={!option.count && !on}
                onClick={() => choose({ [key]: on ? null : option.value })}
              >
                {option.label}
                <PenIcon name="close" className="plain-way__off" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
