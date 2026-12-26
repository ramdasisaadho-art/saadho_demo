import { useState } from 'react';
import { StepButton } from '#components/StepButton.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import './one-at-a-time.css';

/** What was asked, one question at a time, in the middle: each has the place of the longest, so nothing moves as one steps on. */
export function OneAtATime({ questions }) {
  const [at, setAt] = useState(0);
  const step = (by) => setAt((was) => was + by);
  return (
    <div className="one-at-a-time" data-lit role="group" aria-roledescription="carousel">
      <Ornament name="flame" className="one-at-a-time__flame" />
      <ul className="one-at-a-time__all" aria-live="polite">
        {questions.map((question, i) => (
          <li key={question} className={cx('one-at-a-time__one', 't-statement-m', i === at && 'is-on')} lang={langOf(question)} aria-hidden={i !== at || undefined}>
            {question}
          </li>
        ))}
      </ul>
      {questions.length > 1 && (
        <div className="one-at-a-time__steps t-meta">
          <StepButton dir={-1} label="Previous" onClick={() => step(-1)} disabled={!at} />
          <span>
            {at + 1} / {questions.length}
          </span>
          <StepButton dir={1} label="Next" onClick={() => step(1)} disabled={at === questions.length - 1} />
        </div>
      )}
    </div>
  );
}
