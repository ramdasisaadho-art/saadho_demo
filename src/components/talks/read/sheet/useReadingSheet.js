import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef } from 'react';
import { phaseOf } from '../../phases.js';
import { marksIn } from '../piecesOf.js';
import { useEvening } from './useEvening.js';
import { useKeysBack } from './useKeysBack.js';

const NONE = new Map();

/**
 * What every sheet for reading has in common, whatever it looks like: the talk's film lifted onto it from the page and
 * back (useEvening), the word looked for, the other language, and the keyboard. It is opened from its door on the page.
 * given:    all that a design of `read` is given (README.md), with what the door hands on (Doored.jsx): `sentences`, and
 *           `door`, { button: its button, pressed: { byKeys }, new with each press, tell(is): where the sheet is just now (THEATER in
 *           ../../phases.js) }. Where the page itself says when one leaves (the browser's Back does), also { onLeave(byKeys): it is asked to,
 *           left: { byKeys }, new each time it does }
 * opened(): the sheet has just been opened;  toNow(): one goes back to what is being said (a press on a sentence does)
 * keys:     { ArrowDown: () => … }, more keys while it is open
 * comes:    who comes from a search (`asked`) finds it open, at the words they came for; not where the page says when one leaves: it says when it opens too
 * Returns what ReadingSheet draws with, and the design; phase: what one sees just now (../../phases.js), which its light and its ring follow.
 */
export function useReadingSheet(given, { opened, toNow, keys: more, comes = false } = {}) {
  const { film, find, page, asked, sentences, door } = given;
  const { pieces, now, play } = sentences;

  // Someone who comes from a search finds their word marked, and the words go along all the same
  const isFinding = find.isOpen && find.isOwn && Boolean(find.query.trim());
  const marks = useMemo(() => (pieces && find.marks ? marksIn(pieces, find.marks) : NONE), [pieces, find.marks]);
  const looked = useMemo(() => {
    const is = ({ line, n }) => line === find.looked.line && n === find.looked.n;
    const piece = find.looked && [...marks].find(([, here]) => here.some(is));
    return piece ? { piece: piece[0], n: piece[1].findIndex(is) } : null;
  }, [marks, find.looked]);

  const sheet = useRef(null);
  const place = useRef(null);
  const hold = useRef(null);
  const evening = useEvening({ sheet, place, film: page.film, lifts: page.lifts });
  const { is, isOpen } = evening;
  const phase = phaseOf(is, film.is);
  const { button, pressed, left, tell, onLeave } = door;
  useLayoutEffect(() => {
    tell(is);
    return () => tell('shut');
  }, [is, tell]);

  // On its way, there or home, a film doesn't begin: nobody is to hear a picture that is still flying. One that plays goes on
  const { holdBack, ready } = film;
  const flies = is === 'opens' || is === 'leaves';
  useLayoutEffect(() => {
    if (!flies) return undefined;
    holdBack(true);
    return () => holdBack(false);
  }, [flies, holdBack]);
  // At rest its player comes, unseen: so one press is enough (../../useFilm.js)
  const isAtRest = phase === 'still';
  const begins = useEffectEvent(() => film.second ?? 0);
  useEffect(() => {
    if (isAtRest) ready(begins());
  }, [isAtRest, ready]);

  const open = (byKeys = false) => {
    const isNew = is === 'shut';
    evening.fall();
    if (!sheet.current) return; // it has gone in the same moment (useEvening.js)
    hold.current.focus({ preventScroll: true, focusVisible: byKeys });
    if (isNew) opened?.();
  };
  const leave = (byKeys) => {
    if (find.isOpen && find.isOwn) find.close();
    evening.leave();
    button.current?.focus({ preventScroll: true, focusVisible: byKeys });
  };

  const openNow = useEffectEvent(open);
  const leaveNow = useEffectEvent(leave);
  useEffect(() => {
    if (left) queueMicrotask(() => leaveNow(left.byKeys));
  }, [left]);
  // Once React has drawn it as it lies shut: it opens from there
  useEffect(() => {
    if (pressed) queueMicrotask(() => openNow(pressed.byKeys));
  }, [pressed]);
  // From a search, once the browser has carried the film over from the page before (components/talks/wayOver.js)
  const hasCome = useRef(!comes || Boolean(onLeave));
  useEffect(() => {
    if (hasCome.current || !asked || !pieces) return;
    hasCome.current = true;
    const over = document.activeViewTransition?.finished ?? Promise.resolve();
    over.catch(() => {}).then(() => openNow());
  }, [asked, pieces]);

  const askToLeave = onLeave ?? leave;

  const goOn = () => {
    if (film.isPlaying) return film.pause();
    if (film.isOn) return film.play();
    // For who comes from a search he begins with the sentence that has their word, not with the line it is in
    const wanted = asked && find.isOpen && !find.isOwn && looked ? pieces[looked.piece].at : film.second;
    return film.play(film.isOver ? 0 : (wanted ?? 0));
  };
  const press = useCallback((n) => {
    play(n);
    toNow?.();
  }, [play, toNow]);

  // The same words don't stand in the film a second time
  const { subtitles } = film;
  useEffect(() => {
    if (!isOpen) return;
    subtitles(false);
    return () => subtitles(true);
  }, [isOpen, subtitles]);

  const keys = useEffectEvent((e) => {
    if (e.defaultPrevented || e.target.closest('dialog')) return;
    const does = {
      Escape: () => (find.isOpen && find.isOwn ? find.close() : askToLeave(true)),
      ...(!e.target.closest('button, input') && { ' ': goOn }),
      ...(!e.target.closest('input') && more),
    }[e.key];
    if (!does) return;
    e.preventDefault();
    does();
  });
  useEffect(() => {
    if (!isOpen) return;
    const heard = (e) => keys(e);
    document.addEventListener('keydown', heard);
    return () => document.removeEventListener('keydown', heard);
  }, [isOpen]);

  const onFocus = useKeysBack({ film: page.film, isOpen, isThere: film.begun, first: (focusVisible = Boolean(pressed?.byKeys)) => hold.current.focus({ preventScroll: true, focusVisible }) });
  return { given, pieces, now, marks, looked, isFinding, sheet, place, hold, onFocus, phase, isOpen, leave: askToLeave, goOn, press };
}
