import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { FooterLinks } from '#footer/FooterLinks.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import { Stars } from './Stars.jsx';
import { useWithin } from './useWithin.js';
import './hall.css';

/**
 * The end of the page, where the footer's valley always is: here by night, and its hall is dark. Once one has given, all else goes, the lamp is lit in the hall,
 * and over it stands the thank-you.
 * phase:  'open'; and given: 'goes' (all goes dark), 'night' (the valley is alone), 'lit'
 * summary, words, onAgain: what was given, words.form, and the way back to giving
 */
export function Hall({ ref, titleRef, phase, summary, words, footer, onAgain }) {
  const valley = useRef(null);
  const isNear = useWithin(valley, '60%');
  const isGiven = phase === 'night' || phase === 'lit';
  return (
    <div className="day-hall" data-nav="dark" data-phase={phase} ref={ref}>
      <div className="day-hall__scene" ref={valley}>
        {isNear && <ValleyNight at={1} isBare isLit={phase === 'lit'} className="day-hall__valley" />}
        {isGiven && <Stars isOut={phase === 'lit'} />}
        {isGiven && (
          <div className={cx('container day-hall__thanks', phase === 'lit' && 'is-said')} role="status">
            <h2 className="t-title" ref={titleRef} tabIndex={-1}>{words.done.title}</h2>
            <p className="t-lede">{summary.monthly ? words.done.monthly : words.done.text}</p>
            <p className="day-hall__gift t-statement-s">
              {rupees(summary.amount)}
              {summary.monthly && ` ${words.amount.monthly}`} · {summary.cause.name}
            </p>
            <Button variant="text" onClick={onAgain}>{words.done.again}</Button>
          </div>
        )}
      </div>
      <footer className="day-hall__foot t-body-s">
        <FooterLinks footer={footer} year={new Date().getFullYear()} />
      </footer>
    </div>
  );
}
