import { useState } from 'react';
import { cx } from '#lib/cx.js';
import './near-figures.css';

/**
 * An amount, always at one size. When it becomes another its figures turn over one after another, from the left: the same way for every amount.
 * text: "₹2,500", or nothing
 */
export function NearFigures({ text = '', className }) {
  const [shown, setShown] = useState({ text, was: '', turn: 0 });
  if (shown.text !== text) setShown({ text, was: shown.text, turn: shown.turn + 1 });
  const row = (said, is) =>
    said && (
      <span key={`${shown.turn}-${is}`} className={cx('near-figures__row', `is-${is}`)} aria-hidden="true">
        {[...said].map((sign, i) => <span key={i} style={{ '--i': i }}>{sign}</span>)}
      </span>
    );
  return (
    <span className={cx('near-figures', className)}>
      <span className="visually-hidden">{text}</span>
      {shown.turn > 0 && row(shown.was, 'gone')}
      {row(shown.text, 'here')}
    </span>
  );
}
