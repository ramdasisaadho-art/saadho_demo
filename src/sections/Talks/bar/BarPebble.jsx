import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { afterTransitions } from '#lib/motion.js';
import { useMediaQuery } from '#lib/hooks.js';
import { useNavGives, useNavPlace } from '#nav/useNavGives.js';
import { useGoneBy } from '../find/useGoneBy.js';
import { Still } from '../ListOrFound.jsx';
import { carry } from './carry.js';
import { PebbleField } from './PebbleField.jsx';
import { PebbleSubjects } from './PebbleSubjects.jsx';
import { PebbleWays } from './PebbleWays.jsx';
import { PebbleWords } from './PebbleWords.jsx';
import { PebbleYears } from './PebbleYears.jsx';
import { useLeave } from './useLeave.js';
import { useHeldPage } from './usePaperRoom.js';
import { usePebbleShape } from './usePebbleShape.js';
import { useMonth } from './useReading.js';
import './bar-pebble.css';

/** How much of the head must be in sight again before the pebble is gone, in px. */
const BACK = 24;
/** …and of the head's own field, while what is found stands there: the words searched for are always to be seen in one of the two. */
const FIELD = { within: 'input[type="search"]', early: 24, back: 44 };
/** A phone, whose header gives the pebble the place of Sign in. bar-pebble.css and usePebbleShape.js ask the same. */
const PHONE = '(max-width: 599px)';
/** How far the page is scrolled before what lies open over it folds away, in px. */
const ON = 60;

const PAGES = { years: PebbleYears, subjects: PebbleSubjects, ways: PebbleWays };

/**
 * What stays at hand once the head has gone by: a small pebble of paper in the header's own line (where the site's
 * links stand there, on the header's lower edge), with the search, the year one is in, the subject, the language and
 * the length. Each opens the pebble itself, and it is one paper all the while: it grows from the pebble's shape into the
 * paper's, the words riding on its left edge; from the one to the other it changes shape without closing; and it folds
 * back the same way. The page behind stays as it is.
 *   years     every year, its months, a few of its films (PebbleYears)
 *   subjects  every subject (PebbleSubjects)
 *   ways      the language and the length (PebbleWays)
 *   search    no paper: the pebble only gets wider. The words give way to the field behind the magnifier (PebbleField).
 *             What is found stands in the page (useFindsPlace). As one goes on into it, the pebble folds to the words
 *             that are searched for
 * The others are each one component, exchanged in PAGES alone. The paper takes its height, whatever it is, and follows
 * it while it grows; longer than the paper may be (--room), it scrolls in a part it marks `data-scrolls`. It is given
 *   words, given, way, month   the words, what the head is given, the way to other times, the month one is in
 *   chosen(press)              a choice: the list begins anew under the header
 *   fold(by)                   folds the paper
 * and marks what the keyboard begins at with `data-first`.
 * A head may hand it what it has as one goes past it (`takes`, find/README.md, "From the head into the bar"): then it is
 * the head's own field, which has become as wide as this and stands in its place, and the year, the subject, the language
 * and the length come to it one by one as they reach it. For another head it comes by light, once that has gone by.
 * It has all this by itself (`opens`), so of what the head gives it (find/README.md, "The bar that stays") it takes only
 * where the head is, and what is on show.
 */
export function BarPebble({ head, instead, away, now, change, takes }) {
  const { words } = useTalksContext();
  const { head: given, way, reading } = useBarContext();
  const place = useNavPlace();
  const isPhone = useMediaQuery(PHONE);
  const whole = useRef(null);
  const [open, setOpen] = useState(null);
  // How often each was opened: its page is drawn anew every time, and stays as it was while it folds
  const [drawn, setDrawn] = useState({});
  // From one page to another
  const [turns, setTurns] = useState(false);
  const { search } = given;
  const headGone = useGoneBy(head, { back: BACK, goes: instead });
  const fieldGone = useGoneBy(head, { ...FIELD, is: search.finds && !search.isBars && !takes?.isField });
  const gone = takes?.isField ? Boolean(takes.field) : (search.finds ? search.isBars || fieldGone : headGone) && !away;
  const on = gone || Boolean(open);
  // As the head's own field comes to its place this is there in that moment. Thrown past all of it, it comes by light, with
  // all it says; thrown back, it goes so
  const [comes, setComes] = useState(null);
  const [wasOn, setWasOn] = useState(on);
  if (wasOn !== on) {
    setWasOn(on);
    const isThrown = takes?.thrown.field || (on && (takes?.ways || takes?.years));
    setComes(!takes?.isField ? null : isThrown ? 'light' : 'there');
  }
  useEffect(() => {
    if (comes !== 'light') return;
    let is = true;
    afterTransitions(whole.current, (t) => t.transitionProperty === 'opacity').then(() => is && setComes('there'));
    return () => {
      is = false;
    };
  }, [comes]);
  // The head's own field comes into sight again, by whatever way (the scrollbar, a key): this one gives way to it
  const [wasGone, setWasGone] = useState(gone);
  if (wasGone !== gone) {
    setWasGone(gone);
    if (!gone && (takes?.isField || open === 'search')) setOpen(null);
  }
  // Ended here, it folds at once; the page's step back takes a moment longer
  const [ending, setEnding] = useState(false);
  const [had, setHad] = useState(search.q);
  if (had !== search.q) {
    setHad(search.q);
    setEnding(false);
    // …and by the browser's Back it folds too
    if (search.q === null && open === 'search') setOpen(null);
  }
  const written = Boolean(!ending && search.q?.trim());
  const field = open === 'search' ? 'open' : written && !open ? 'says' : null;
  const month = useMonth(reading);
  const goesFar = way.times.length > 0;
  // What was taken off or chosen meanwhile may leave too few talks for years
  if (open === 'years' && !(goesFar && month)) setOpen(null);

  // What it says already; the rest of it stands in the page still
  const has = { years: !takes || takes.years, subjects: true, ways: !takes || takes.ways };
  usePebbleShape(whole, { open, field, place, has: Object.keys(has).filter((one) => has[one]).join(' '), isDated: Boolean(month), head: takes?.isField ? head : null });
  useNavGives(isPhone && (on || takes?.near) ? 'end' : null);
  useHeldPage(whole, Boolean(PAGES[open]) && isPhone);

  const wordOf = (kind) => whole.current.querySelector(`.pebble__line [data-opens="${kind}"]`);
  const show = (kind, byKey) => {
    search.wake();
    // In the press itself, or a phone keeps its keyboard down
    flushSync(() => {
      setOpen(kind);
      setTurns(Boolean(PAGES[open]));
      if (PAGES[kind]) setDrawn({ ...drawn, [kind]: (drawn[kind] ?? 0) + 1 });
    });
    if (kind === 'search') {
      whole.current.querySelector('.pebble-field input').focus({ preventScroll: true });
      return;
    }
    const page = whole.current.querySelector(`.pebble__page[data-kind="${kind}"]`);
    if (byKey) (page.querySelector('[data-first]') ?? page.querySelector('[data-scrolls] a[href], :checked'))?.focus({ preventScroll: true });
  };
  /** by: 'key', and the keyboard goes back to the word that opened it; 'press', 'focus': it has gone elsewhere (useLeave) */
  const fold = (by) => {
    if (open === 'search') return by === 'key' ? stop(by) : rest();
    const within = whole.current.contains(document.activeElement);
    const word = wordOf(open);
    setOpen(null);
    if (by === 'press') document.activeElement.blur();
    else if (within) requestAnimationFrame(() => word.focus({ preventScroll: true, focusVisible: by === 'key' }));
  };
  /** The field folds: to the words that stand in it, or away */
  const rest = () => {
    setOpen(null);
    if (whole.current.contains(document.activeElement)) document.activeElement.blur();
    if (!written && search.q !== null) search.close();
  };
  /** The search ends, and the page is where it was */
  const stop = (by) => {
    setOpen(null);
    if (search.q !== null) {
      setEnding(true);
      search.close();
    }
    if (by === 'key') requestAnimationFrame(() => wordOf('search').focus({ preventScroll: true, focusVisible: true }));
    else if (whole.current.contains(document.activeElement)) document.activeElement.blur();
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

  // From the field one goes on into what is found: only by the reader's own hand, for the page moves by itself as that comes
  useEffect(() => {
    if (open !== 'search') return;
    let at = window.scrollY;
    let byHand = false;
    const hand = (e) => {
      byHand ||= !whole.current.contains(e.target);
    };
    const look = () => {
      if (!byHand) at = window.scrollY;
      else if (Math.abs(window.scrollY - at) > ON) folds.current('focus');
    };
    const heard = { wheel: hand, touchmove: hand, scroll: look };
    Object.entries(heard).forEach(([name, hear]) => window.addEventListener(name, hear, { passive: true }));
    return () => Object.entries(heard).forEach(([name, hear]) => window.removeEventListener(name, hear));
  }, [open, search.q, search.finds]);

  /** A choice made here: the list of it begins under the header, and the pebble says it. */
  const chosen = useCallback(
    (press) => {
      press();
      from.current = null;
      way.again();
    },
    [way],
  );

  useArrivals(whole, takes, { on, place, isOpen: Boolean(open) });

  if (!place) return null;
  return createPortal(
    <div
      className={cx('pebble', on && 'is-here', open && 'is-open')}
      data-open={open ?? undefined}
      data-field={field ?? undefined}
      data-written={written || undefined}
      data-turns={turns || undefined}
      data-from-head={takes?.isField || undefined}
      data-comes={comes ?? undefined}
      style={{ '--night-of-head': words.daybreak.night }}
      ref={whole}
      inert={!on}
    >
      {/* A press beside it only folds it: it goes with the press, or a finger would open the film under it */}
      <div className="pebble__beside" onClick={() => fold('press')} />
      <span className="pebble__shade pebble__shade--rests" />
      {Object.keys(PAGES).map((kind) => (
        <span key={kind} className="pebble__shade" data-kind={kind} data-on={open === kind || undefined} />
      ))}
      <div className="pebble__paper" data-part="bar">
        <PebbleField is={field} {...{ words, given, toFinds: way.toFinds }} isShort={isPhone} onUse={() => setOpen('search')} onFold={rest} onStop={stop} />
        {Object.entries(PAGES).map(([kind, Page]) => (
          <div key={kind} className={cx('pebble__page', open === kind && 'is-open')} data-kind={kind} inert={open !== kind}>
            <div className="pebble__on">
              <Still on={open !== kind}>
                {drawn[kind] && <Page key={drawn[kind]} {...{ words, given, way, month, chosen, fold }} />}
              </Still>
            </div>
            <button type="button" className="pebble__close" aria-label={words.subjects.close} onClick={(e) => fold(e.detail ? 'press' : 'key')}>
              <PenIcon name="close" />
            </button>
          </div>
        ))}
      </div>
      <span className="pebble__edge" />
      {/* Not on the paper itself, whose window would cut a word that is on its way to it */}
      <div className="pebble__line" onPointerEnter={search.wake} inert={Boolean(field)}>
        <button type="button" className="pebble__search" data-opens="search" aria-label={words.search.open} onClick={() => show('search')}>
          <PenIcon name="search" />
        </button>
        {/* Under the field, and until the list is back, they stay as they were */}
        <Still on={Boolean(field) || search.finds}>
          <PebbleWords {...{ words, now, change, month, goesFar, has, open, toggle, given }} saysSubject={!takes || takes.subject} takesOff={chosen} />
        </Still>
      </div>
    </div>,
    place,
  );
}
BarPebble.opensYears = true;
BarPebble.searches = true;
BarPebble.takes = true;

/** What the head hands over sets off from where it stood, and back again from here (carry.js). While something is open here,
    the list begins anew with a choice, and all of that comes by light. */
function useArrivals(whole, takes, { on, place, isOpen }) {
  const { years, ways, subject, from, thrown } = takes || {};
  const was = useRef(null);
  useLayoutEffect(() => {
    if (!place || !from) return;
    const before = was.current;
    was.current = { on, years, ways, subject };
    // As it comes, what it has already comes with it
    if (!before || !on || !before.on) return;
    Object.entries({ years, ways, subjects: subject }).forEach(([kind, has]) => {
      const name = kind === 'subjects' ? 'subject' : kind;
      if (Boolean(before[name]) === Boolean(has)) return;
      const there = from(kind);
      const here = whole.current.querySelector(`.pebble__one[data-kind="${kind}"]`);
      if (!there || !here?.getClientRects().length) return;
      const isThrown = isOpen || thrown[name];
      if (has) carry(there, here, { isFree: kind === 'subjects', isThrown });
      else if (kind !== 'subjects') carry(here, there, { isThrown });
    });
  }, [whole, from, place, on, years, ways, subject, thrown, isOpen]);
}
