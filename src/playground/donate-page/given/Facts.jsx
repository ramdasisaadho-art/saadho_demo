import { Fragment } from 'react';
import { cx } from '#lib/cx.js';
import './facts.css';

// "Nov 2026 – Feb 2027" is one thing: it never breaks inside
const DATES = /([A-Z][a-z]{2,8} \d{4} – [A-Z][a-z]{2,8} \d{4})/;

/**
 * A line of facts (`facts` of a slide or of Winter Seva): "Nov 2026 – Feb 2027 · 30,000+ Lives to Reach · North India & beyond". The dot belongs to
 * the fact before it, so a line that wraps never begins with one, and a range of dates stays whole.
 * whole: every fact stands whole, and the line breaks only between them
 * Its role is the parent's (t-statement-xs, t-body-s, …): put it on `className`.
 */
export function Facts({ facts, whole = false, className }) {
  return (
    <p className={cx('facts', className)}>
      {facts.map((fact, i) => (
        <Fragment key={fact}>
          <span className={cx('facts__fact', whole && 'facts__fact--whole')}>
            {fact.split(DATES).map((part, k) => (k % 2 ? <span key={k} className="facts__dates">{part}</span> : part))}
            {i < facts.length - 1 && <span aria-hidden="true">{'\u00a0·'}</span>}
          </span>
          {/* Between the facts, outside what never breaks: this is where a line may */}
          {i < facts.length - 1 && ' '}
        </Fragment>
      ))}
    </p>
  );
}
