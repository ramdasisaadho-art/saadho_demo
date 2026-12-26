import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { marksIn, piecesOf } from './piecesOf.js';
import { useEvening } from './useEvening.js';
import { useKeysBack } from './useKeysBack.js';
import { useSaying } from './useSaying.js';

const NONE = new Map();

/**
 * What every way of reading here has in common, whatever it looks like: the talk's film lifted onto a sheet over the
 * page and back (useEvening), what is being said, the word looked for, the other language, and the keyboard.
 * given:    all that a design of `read` is given (components/talks/read/README.md); inWhole, the playground's: sentences
 *           aren't cut where one would draw breath, to see how a very long one stands
 * opened(): the sheet has just been opened;  toNow(): one goes back to what is being said (a press on a sentence does)
 * keys:     { ArrowDown: () => … }, more keys while it is open
 * comes:    who comes from a search (`asked`) finds it open, at the words they came for
 * Returns what ReadingSheet draws with, and the design.
 */
export function useReadingSheet(given, { opened, toNow, keys: more, comes = false } = {}) {
  const { text, film, find, page, talk, asked, inWhole } = given;
  const { lines, wake } = text;
  useEffect(() => wake(), [wake]);
  const pieces = useMemo(() => {
    const all = lines && piecesOf(lines, talk.seconds);
    return all && inWhole ? inSentences(all) : all;
  }, [lines, talk.seconds, inWhole]);
  const { now, play } = useSaying(pieces, film);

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
  const opener = useRef(null);
  const said = useRef(null);
  const hold = useRef(null);
  const evening = useEvening({ sheet, place, film: page.film });
  const isOpen = evening.is === 'evening';
  // The words are drawn as one comes near what opens them, and stay
  const [isDrawn, setDrawn] = useState(false);
  const draw = useCallback(() => setDrawn(true), []);

  const open = (e) => {
    const isNew = evening.is === 'day';
    draw();
    evening.fall();
    hold.current.focus({ preventScroll: true, focusVisible: Boolean(e) && isByKeys(e) });
    if (isNew) opened?.();
  };
  const leave = (byKeys) => {
    if (find.isOpen && find.isOwn) find.close();
    evening.leave();
    opener.current.focus({ preventScroll: true, focusVisible: byKeys });
  };

  // Once the browser has carried the film over from the page before (components/talks/wayOver.js)
  const openNow = useRef(null);
  useLayoutEffect(() => {
    openNow.current = open;
  });
  const hasCome = useRef(!comes);
  useEffect(() => {
    if (hasCome.current || !asked || !pieces) return;
    hasCome.current = true;
    const over = document.activeViewTransition?.finished ?? Promise.resolve();
    over.catch(() => {}).then(() => openNow.current());
  }, [asked, pieces]);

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
        Escape: () => (find.isOpen && find.isOwn ? find.close() : leave(true)),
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

  const onFocus = useKeysBack({ film: page.film, isOpen, isThere: film.isOn, first: (focusVisible) => hold.current.focus({ preventScroll: true, focusVisible }) });
  return { given, pieces, now, marks, looked, isFinding, sheet, place, opener, said, hold, onFocus, evening, isOpen, isDrawn, draw, open, leave, goOn, press };
}

/** A button's click that a key gave: no pointer pressed it. What it hands the keyboard to is ringed then, and only then. */
export const isByKeys = (click) => click.detail === 0;

/** The pieces a sentence was cut into, together again. */
function inSentences(pieces) {
  const whole = [];
  for (const piece of pieces) {
    const before = whole.at(-1);
    if (!before || /[.?!।…]["”’)\]]*$/.test(before.text)) {
      whole.push({ ...piece });
      continue;
    }
    const shift = before.text.length + 1;
    before.parts = [...before.parts, ...piece.parts.map((part) => ({ ...part, shift: part.shift + shift }))];
    before.text += ` ${piece.text}`;
  }
  return whole;
}
