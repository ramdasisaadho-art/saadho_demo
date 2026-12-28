import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useGoneBy } from '#sections/parts/list/find/useGoneBy.js';
import { useWayBack } from './useWayBack.js';
import './bar-strip.css';

/**
 * A strip under the header, the bar that stays before the pebble: what is on show, which a press changes on the sheet of
 * subjects, and the search. Before the search it leaves room for the way through the list (TalksContext, `bar`).
 * lead:     the words before it ("Talks on")
 * sign:     a small picture before the words (decoration)
 * every:    a word at the right for that press ("Every subject"); what is on show is then only said
 * upwards:  it is there only on the way back up, and goes again on the way down
 * children: what lies in the bar behind the words (decoration)
 * The rest is what every bar is given: src/sections/parts/list/find/README.md, "The bar that stays".
 */
export function BarStrip({ head, lead, sign, now, change, search, onChange, onSearch, onNear, every, instead, upwards, className, children }) {
  const gone = useGoneBy(head, { goes: instead });
  const back = useWayBack(upwards);
  // The keyboard is in it
  const [held, setHeld] = useState(false);
  const on = gone && (!upwards || back || held);
  const { setBar } = useTalksContext();
  const said = (
    <>
      {sign}
      <span>
        {lead && `${lead} `}
        <span className={lead && 'staying-bar__named'}>{now}</span>
      </span>
    </>
  );
  return (
    <div
      className={cx('staying-bar', on && 'is-on', className)}
      data-part="bar"
      inert={!on}
      onFocus={(e) => setHeld(e.target.matches(':focus-visible'))}
      onBlur={() => setHeld(false)}
    >
      {children}
      <div className="staying-bar__row container">
        {every ? (
          <p className="staying-bar__now t-statement-s">{said}</p>
        ) : (
          <button type="button" className="staying-bar__now t-statement-s" aria-haspopup="dialog" aria-label={`${now}. ${change}`} onClick={onChange}>
            {said}
            <PenIcon name="down" />
          </button>
        )}
        <span className="staying-bar__room" ref={setBar} />
        {every && (
          <button type="button" className="staying-bar__every t-body-s" aria-haspopup="dialog" onClick={onChange}>
            {every}
            <PenIcon name="down" />
          </button>
        )}
        <button type="button" className={cx('staying-bar__search', every && 'staying-bar__search--said t-body-s')} aria-label={search} onPointerDown={onNear} onClick={onSearch}>
          <PenIcon name="search" />
          {every && <span className="staying-bar__word">{search}</span>}
        </button>
      </div>
    </div>
  );
}
