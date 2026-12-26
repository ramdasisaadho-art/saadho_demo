import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useGoneBy } from './useGoneBy.js';
import { useWayBack } from './useWayBack.js';
import './staying-bar.css';

/**
 * What stays at hand under the header once a head has gone by: what is on show, which a press
 * changes on the sheet of subjects, and the search.
 * head:     a ref to the head's element
 * lead:     the words before it ("Talks on")
 * sign:     a small picture before the words (decoration)
 * now, change: what is on show, and what a press does, read aloud
 * onChange: the press, given its event;  onSearch, and onNear just before it
 * every:    a word at the right for that press ("Every subject"); what is on show is then only said
 * instead:  it takes the place of a head that has stood there, pinned, and now goes back up to its own
 * away:     the head's search stands in its place (a bar that is the header's own line: Bar.inHeader)
 * upwards:  it is there only on the way back up, and goes again on the way down
 * Before the search it leaves room for the way through the list (TalksContext, `bar`).
 * children: what lies in the bar behind the words (decoration)
 * It is a part of its own, `bar` (README.md, "The bar that stays"): a head asks for it with these props, and
 * the design that is chosen draws it.
 */
export function StayingBar(props) {
  const { Bar } = useBarContext();
  return <Bar {...props} />;
}

/** A strip under the header. */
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
