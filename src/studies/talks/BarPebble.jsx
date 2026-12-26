import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { useNavGives, useNavPlace } from '#nav/useNavGives.js';
import { useGoneBy } from '#sections/Talks/find/useGoneBy.js';
import { Still } from '#sections/Talks/ListOrFound.jsx';
import { BarWords } from './BarWords.jsx';
import { PebbleSearch } from './PebbleSearch.jsx';
import { PebbleSubjects } from './PebbleSubjects.jsx';
import { PebbleYears } from './PebbleYears.jsx';
import { TurningYear } from './TurningYear.jsx';
import { useLeave } from './useLeave.js';
import { useHeldPage } from './usePaperRoom.js';
import { usePebbleShape } from './usePebbleShape.js';
import { useMonth } from './useReading.js';
import './bar-pebble.css';

/** How much of the head must be in sight again before the pebble is gone, in px. */
const BACK = 24;
/** A phone, whose header gives the pebble the place of Sign in. bar-pebble.css and usePebbleShape.js ask the same. */
const PHONE = '(max-width: 599px)';
/** How far the page is scrolled before what lies open over it folds away, in px. */
const ON = 60;

const PAGES = { years: PebbleYears, subjects: PebbleSubjects, search: PebbleSearch };

/**
 * What stays at hand once the head has gone by: a small pebble of paper in the header's own line (where the site's
 * links stand there, on the header's lower edge), with the year one is in, the subject, and the search. Each opens the
 * pebble itself, and it is one paper all the while: it grows from the pebble's shape into the paper's, the words riding
 * on its left edge; from the one to the other it changes shape without closing; and it folds back the same way. The
 * page behind stays as it is.
 *   years     every year, its months, a few of its films (PebbleYears)
 *   subjects  every subject, the language and the length (PebbleSubjects)
 *   search    the year and the subject give way to the field, and the magnifier goes to its beginning (PebbleSearch)
 * Each of the three is one component, exchanged in PAGES alone. The paper takes its height, whatever it is, and follows
 * it while it grows; longer than the paper may be (--room), it scrolls in a part it marks `data-scrolls`. It is given
 *   words, given, way, month   the words, what the head is given, the way to other times, the month one is in
 *   chosen(press)              a choice: the list begins anew under the header
 *   fold(by), onOther(kind)    folds the paper; the press that turns it into another of the three
 * and marks what the keyboard begins at with `data-first`.
 * It has all this by itself (`opens`), so of what the head gives it (find/README.md, "The bar that stays") it takes only
 * where the head is, and what is on show.
 */
export function BarPebble({ head, instead, away, now, change }) {
  const { words } = useTalksContext();
  const { head: given, way, reading } = useBarContext();
  const place = useNavPlace();
  const isPhone = useMediaQuery(PHONE);
  const whole = useRef(null);
  const [open, setOpen] = useState(null);
  // How often each was opened: its page is drawn anew every time, and stays as it was while it folds
  const [drawn, setDrawn] = useState({});
  const gone = useGoneBy(head, { back: BACK, goes: instead }) && !away;
  const on = gone || Boolean(open);
  const month = useMonth(reading);
  const goesFar = way.times.length > 0;
  // What was taken off or chosen meanwhile may leave too few talks for years
  if (open === 'years' && !(goesFar && month)) setOpen(null);

  usePebbleShape(whole, open, place);
  useNavGives(on && isPhone ? 'end' : null);
  useHeldPage(whole, Boolean(open) && isPhone);

  const wordOf = (kind) => whole.current.querySelector(`.pebble__line [data-opens="${kind}"]`);
  const show = (kind, byKey) => {
    given.search.wake();
    // In the press itself, or a phone keeps its keyboard down
    flushSync(() => {
      setOpen(kind);
      setDrawn({ ...drawn, [kind]: (drawn[kind] ?? 0) + 1 });
    });
    const page = whole.current.querySelector(`.pebble__page[data-kind="${kind}"]`);
    if (kind === 'search') page.querySelector('input').focus({ preventScroll: true });
    else if (byKey) (page.querySelector('[data-first]') ?? page.querySelector('[data-scrolls] a[href]'))?.focus({ preventScroll: true });
  };
  /** by: 'key', and the keyboard goes back to the word that opened it; 'press', 'focus': it has gone elsewhere (useLeave) */
  const fold = (by) => {
    const within = whole.current.contains(document.activeElement);
    const word = wordOf(open);
    setOpen(null);
    if (by === 'press') document.activeElement.blur();
    else if (within) requestAnimationFrame(() => word.focus({ preventScroll: true, focusVisible: by === 'key' }));
  };
  const toggle = (kind) => (e) => (open === kind ? fold(e.detail ? 'press' : 'key') : show(kind, e.detail === 0));
  useLeave(whole, Boolean(open), fold);

  // The reader goes on: the years and the subjects fold away. What is being written stays
  const from = useRef(0);
  const folds = useRef(fold);
  useEffect(() => {
    folds.current = fold;
  });
  useEffect(() => {
    if (!open || open === 'search') return;
    from.current = window.scrollY;
    const look = () => {
      from.current ??= window.scrollY;
      if (Math.abs(window.scrollY - from.current) > ON) folds.current('focus');
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [open]);

  /** A choice made here: the list of it begins under the header, and the pebble says it. */
  const chosen = useCallback(
    (press) => {
      press();
      from.current = null;
      way.again();
    },
    [way],
  );

  if (!place) return null;
  const year = month?.slice(0, 4);
  return createPortal(
    <div className={cx('pebble', on && 'is-here', open && 'is-open')} data-open={open ?? undefined} ref={whole} inert={!on}>
      {/* A press beside it only folds it: it goes with the press, or a finger would open the film under it */}
      <div className="pebble__beside" onClick={() => fold('press')} />
      <span className="pebble__shade pebble__shade--rests" />
      {Object.keys(PAGES).map((kind) => (
        <span key={kind} className="pebble__shade" data-kind={kind} data-on={open === kind || undefined} />
      ))}
      <div className="pebble__paper" data-part="bar">
        <div className="pebble__line" onPointerEnter={given.search.wake}>
          <BarWords
            className="bar-words--paper pebble__words"
            now={now}
            change={change}
            expanded={open === 'subjects'}
            onChange={toggle('subjects')}
            takesOff={chosen}
            year={
              year &&
              (goesFar ? (
                <button type="button" className="pebble__year t-heading" data-opens="years" aria-expanded={open === 'years'} onClick={toggle('years')}>
                  <span className="visually-hidden">{say(words.more.from, { time: timeInWords(month) })}. </span>
                  <TurningYear year={year} />
                  <PenIcon name="down" />
                  <span className="visually-hidden">. {words.more.years}</span>
                </button>
              ) : (
                <span className="pebble__year t-heading">
                  <TurningYear year={year} />
                </span>
              ))
            }
          />
          <button type="button" className="pebble__search" data-opens="search" aria-label={words.search.open} aria-expanded={open === 'search'} onClick={toggle('search')}>
            <PenIcon name="search" />
          </button>
        </div>
        {Object.entries(PAGES).map(([kind, Page]) => (
          <div key={kind} className={cx('pebble__page', open === kind && 'is-open')} data-kind={kind} inert={open !== kind}>
            <div className="pebble__on">
              <Still on={open !== kind}>
                {drawn[kind] && <Page key={drawn[kind]} {...{ words, given, way, month, chosen, fold }} onOther={(other) => (e) => show(other, e.detail === 0)} />}
              </Still>
            </div>
            <button type="button" className="pebble__close" aria-label={kind === 'search' ? words.search.stop : words.subjects.close} onClick={(e) => fold(e.detail ? 'press' : 'key')}>
              <PenIcon name="close" />
            </button>
          </div>
        ))}
      </div>
    </div>,
    place,
  );
}
BarPebble.opensYears = true;
