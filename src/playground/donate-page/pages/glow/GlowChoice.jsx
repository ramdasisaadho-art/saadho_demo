import { useEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import './glow-choice.css';

/**
 * What there is to choose from, in the place of the line and its bead for as long as one chooses.
 * label: what is asked;  options: [{ key, text }];  chosen: the key;  onChoose(key);  onClose(): left as it was
 */
export function GlowChoice({ label, options, chosen, onChoose, onClose }) {
  const list = useRef(null);
  useEscape(true, onClose);
  useEffect(() => list.current.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }), []);
  return (
    <div className="glow-choice" role="group" aria-label={label}>
      <p className="glow-choice__label t-label">{label}</p>
      <ul ref={list}>
        {options.map(({ key, text }) => (
          <li key={key}>
            <button type="button" className={cx('glow-choice__one t-heading', key === chosen && 'is-chosen')} aria-pressed={key === chosen} onClick={() => onChoose(key)}>
              {text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
