import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { marksIn } from '../piecesOf.js';
import { useEvening } from './useEvening.js';
import { useKeysBack } from './useKeysBack.js';

const NONE = new Map();

/**
 * What every sheet for reading has in common, whatever it looks like: the talk's film lifted onto it from the page and
 * back (useEvening), the word looked for, the other language, and the keyboard. It is opened from its door on the page.
 * given:    all that a design of `read` is given (README.md), with what the door hands on (Doored.jsx): `sentences`, and
 *           `door`, { button: its button, pressed: { byKeys }, new with each press, setOpen(boolean) }. Where the page itself
 *           says when one leaves (the browser's Back does), also { onLeave(byKeys): it is asked to, left: { byKeys }, new each time it does }
 * opened(): the sheet has just been opened;  toNow(): one goes back to what is being said (a press on a sentence does)
 * keys:     { ArrowDown: () => … }, more keys while it is open
 * comes:    who comes from a search (`asked`) finds it open, at the words they came for; not where the page says when one leaves: it says when it opens too
 * Returns what ReadingSheet draws with, and the design.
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
  const isOpen = evening.is === 'evening';
  const { button, pressed, left, setOpen, onLeave } = door;
  useLayoutEffect(() => {
    setOpen(isOpen);
    return () => setOpen(false);
  }, [isOpen, setOpen]);

  const open = (byKeys = false) => {
    const isNew = evening.is === 'day';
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

  const openNow = useRef(null);
  const leaveNow = useRef(null);
  useLayoutEffect(() => {
    openNow.current = open;
    leaveNow.current = leave;
  });
  useEffect(() => {
    if (left) queueMicrotask(() => leaveNow.current(left.byKeys));
  }, [left]);
  // Once React has drawn it as it lies shut: it opens from there
  useEffect(() => {
    if (pressed) queueMicrotask(() => openNow.current(pressed.byKeys));
  }, [pressed]);
  // From a search, once the browser has carried the film over from the page before (components/talks/wayOver.js)
  const hasCome = useRef(!comes || Boolean(onLeave));
  useEffect(() => {
    if (hasCome.current || !asked || !pieces) return;
    hasCome.current = true;
    const over = document.activeViewTransition?.finished ?? Promise.resolve();
    over.catch(() => {}).then(() => openNow.current());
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

  const keys = useRef(null);
  useLayoutEffect(() => {
    keys.current = (e) => {
      if (e.defaultPrevented || e.target.closest('dialog')) return;
      const does = {
        Escape: () => (find.isOpen && find.isOwn ? find.close() : askToLeave(true)),
        ...(!e.target.closest('button, input') && { ' ': goOn }),
        ...(!e.target.closest('input') && more),
      }[e.key];
      if (!does) return;
      e.preventDefault();
      does();
    };
  });
  useEffect(() => {
    if (!isOpen) return;
    const heard = (e) => keys.current(e);
    document.addEventListener('keydown', heard);
    return () => document.removeEventListener('keydown', heard);
  }, [isOpen]);

  const onFocus = useKeysBack({ film: page.film, isOpen, isThere: film.isOn, first: (focusVisible = Boolean(pressed?.byKeys)) => hold.current.focus({ preventScroll: true, focusVisible }) });
  return { given, pieces, now, marks, looked, isFinding, sheet, place, hold, onFocus, evening, isOpen, leave: askToLeave, goOn, press };
}
