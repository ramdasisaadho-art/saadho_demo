import { useEffect, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { Photo } from '#components/Photo.jsx';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { DRAFTS } from './drafts.js';
import { amountLine } from './offering.js';
import { CAUSE_PHOTOS } from './photos.js';
import './beside-bar.css';

/**
 * The giving on a phone, once its card has gone: a small pane of glass over the bottom bar, that knows what one is looking at. As the next photograph comes up
 * over the last, so does the small one in it, and the name melts into the next.
 * after: a ref to the card;  last: a ref to the page's last button, which takes its place;  isAway: something lies over the page
 * barRef, buttonRef: what the sheet opens out of
 */
export function BesideBar({ gift, form, names, after, last, isAway, barRef, buttonRef, onOffer }) {
  const [seen, setSeen] = useState({ after: true, last: false });
  useEffect(() => {
    const of = new Map([[after.current, 'after'], [last.current, 'last']]);
    const watcher = new IntersectionObserver((entries) => setSeen((now) => ({ ...now, ...Object.fromEntries(entries.map((one) => [of.get(one.target), one.isIntersecting])) })));
    of.forEach((_, el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, [after, last]);
  const isShown = !seen.after && !seen.last && !isAway;
  const line = amountLine(gift.summary, form);
  return (
    <div className={cx('beside-bar', isShown && 'is-shown')} ref={barRef} inert={!isShown}>
      <span className="beside-bar__picture" aria-hidden="true">
        {Object.keys(names).map((key) => (
          <span key={key} className="beside-bar__one" data-is={key === gift.cause || undefined}>
            <Photo photo={{ ...CAUSE_PHOTOS[key], alt: '' }} sizes="80px" />
          </span>
        ))}
      </span>
      <p className="beside-bar__words">
        <span className="beside-bar__name t-statement-s"><Turns is={gift.cause} wide>{names[gift.cause]}</Turns></span>
        <span className="beside-bar__amount t-body-s"><Turns is={line} wide>{line || form.amount.label}</Turns></span>
      </p>
      <Button size="sm" className="beside-bar__offer" ref={buttonRef} onClick={onOffer}>{DRAFTS.offer}</Button>
    </div>
  );
}
