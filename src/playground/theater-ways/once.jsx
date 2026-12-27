import { useEffect, useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import { SAYS } from './talks.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import './once.css';

/** Said once, over the list, for every video in it: where they play. It stays in sight as one goes down the list, and takes one that
    plays along. */
function Around({ goesThere: asked, children }) {
  const [goesThere, set] = useState(Boolean(asked));
  useEffect(() => set(Boolean(asked)), [asked]);
  const choice = (is, says) => (
    <button type="button" className={cx('once__one', goesThere === is && 'is-on')} aria-pressed={goesThere === is} onClick={() => set(is)}>
      {is && <TheaterIcon />}
      <span>
        {says}
        <BrushLine />
      </span>
    </button>
  );
  return (
    <div className={cx('once', goesThere && 'is-there')}>
      <div className="once__bar t-meta">
        <span className="once__count">449 talks, newest first</span>
        <div className="once__choice" role="group" aria-label={SAYS.play}>
          <span aria-hidden="true">{SAYS.play}</span>
          {choice(false, SAYS.playHere)}
          {choice(true, SAYS.playThere)}
        </div>
      </div>
      {children(goesThere)}
    </div>
  );
}

export const once = { name: 'once', near: '.film__play', Around };
