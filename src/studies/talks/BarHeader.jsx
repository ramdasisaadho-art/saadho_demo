import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useNavGives, useNavPlace } from '#nav/useNavGives.js';
import { WaveIcon } from '#nav/WaveIcon.jsx';
import { useGoneBy } from '#sections/Talks/find/useGoneBy.js';
import { BarWords } from '#sections/Talks/bar/BarWords.jsx';
import { YearsFold } from './YearsFold.jsx';
import './bar-header.css';

/** How much of the head must be in sight again before the header has its line back, in px. */
const BACK = 24;

/**
 * What stays at hand once the head has gone by, in the header's own line: the year one is in, the subject
 * and the search stand where the site's links and Sign in stood, on the header's own paper. Nothing
 * moves; one set of words fades as the other comes. On a laptop "Menu" gives the links back for as long as
 * the pointer is on the header; a phone has them in its bottom bar.
 * What it is given: src/sections/Talks/find/README.md, "The bar that stays"
 */
export function BarHeader({ head, instead, away, now, change, search, onChange, onSearch, onNear }) {
  const { words } = useTalksContext();
  const place = useNavPlace();
  const gone = useGoneBy(head, { back: BACK, goes: instead }) && !away;
  const [links, lend] = useLinksBack(place, gone);
  const on = gone && !links;
  useNavGives(on ? 'middle end paper' : null);
  if (!place) return null;
  return createPortal(
    <div className={cx('bar-header', 'container', on && 'is-on', away && 'is-away')} data-part="bar" inert={!on}>
      <BarWords className="bar-header__words" now={now} change={change} onChange={onChange} />
      <button type="button" className="bar-header__menu t-label" onClick={lend}>
        <WaveIcon open={false} />
        {words.bar.menu}
      </button>
      {/* Last, where a head's own magnifier sets off from (SearchLine) */}
      <button type="button" className="bar-header__search t-body-s" aria-label={search} onPointerDown={onNear} onClick={onSearch}>
        <span className="bar-header__said">{search}</span>
        <PenIcon name="search" />
      </button>
    </div>,
    place,
  );
}
BarHeader.inHeader = true;
BarHeader.Years = YearsFold;

/** How far the page goes on before the links it was given back for are done with, in px. */
const ON = 40;

/**
 * The site's links, back in the header for a moment: until the pointer leaves it or the page goes on.
 * Returns [whether they are back, the press that brings them]. A keyboard goes on to the first of them, and
 * the header keeps them while it is there (navbar.css).
 */
function useLinksBack(place, gone) {
  const [back, setBack] = useState(false);
  const keys = useRef(false);
  if (back && !gone) setBack(false);
  useEffect(() => {
    if (!back) return;
    const header = place.parentElement;
    if (keys.current) header.querySelector('.nav__links a')?.focus();
    const from = window.scrollY;
    const done = () => setBack(false);
    // What it was over goes as the links come, which is no leaving
    const left = (e) => e.clientY >= header.getBoundingClientRect().bottom && done();
    const blurred = (e) => keys.current && !header.contains(e.relatedTarget) && done();
    const look = () => Math.abs(window.scrollY - from) > ON && done();
    header.addEventListener('pointerleave', left);
    header.addEventListener('focusout', blurred);
    window.addEventListener('scroll', look, { passive: true });
    return () => {
      header.removeEventListener('pointerleave', left);
      header.removeEventListener('focusout', blurred);
      window.removeEventListener('scroll', look);
    };
  }, [back, place]);
  return [
    back,
    (e) => {
      keys.current = e.detail === 0;
      setBack(true);
    },
  ];
}
