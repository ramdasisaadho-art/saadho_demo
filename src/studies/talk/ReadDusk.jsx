import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { afterTransitions, ms, prefersReducedMotion, token } from '#lib/motion.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { DuskWords } from './DuskWords.jsx';
import { FineRing } from './FineRing.jsx';
import { Passing } from '#components/talks/read/Passing.jsx';
import { marksIn, pieceAt, piecesOf } from '#components/talks/read/piecesOf.js';
import { useEvening } from '#components/talks/read/sheet/useEvening.js';
import { useKeysBack } from '#components/talks/read/sheet/useKeysBack.js';
import { useSaying } from '#components/talks/read/useSaying.js';
import { useWordsAlong } from '#components/talks/read/sheet/useWordsAlong.js';
import '#components/talks/read/sheet/skies.css';
import './read-dusk.css';
import './skies.css';

/** The words rise one after another: how far, how long after the evening began, and between one and the next. */
const RISE = { by: 22, from: 360, each: 90, most: 7 };

/* TODO(component, mid): an older copy of what the site has: marks, looked, open and leave, the subtitles, the keys, goOn and press are
   components/talks/read/sheet/useReadingSheet.js (with useKeysBack), and the ring, the ×, Find, the other language and “back to now” are ReadingSheet.jsx's parts,
   as playground/reading/ReadMist.jsx uses them. Build it on those, with a door of its own and `opened` for rise(); keep what is its own: `rise`, `turn` and
   the sentence under the film. About 100 lines go, and a fix to the sheet reaches it (goOn here knows no `isOver`, so once a talk is over the ring begins at its end). */
/**
 * Reading what is said as an evening: on the page one sentence stands under the film, the one being said. A press, and
 * it is night over the valley: the film and his words alone, a flame beside the sentence being said (read/README.md says
 * what it is given). The film is moved, never taken from its place (useEvening); the words are cut from the transcript's
 * lines (piecesOf) and go along with it (useWordsAlong).
 */
export function ReadDusk({ isDay = false, words, text, film, find, share, page, talk }) {
  const { painting, night } = useTalksContext().words.skies[isDay ? 'valley' : 'dusk'];
  const { lines, wake } = text;
  useEffect(() => wake(), [wake]);
  const pieces = useMemo(() => lines && piecesOf(lines, talk.seconds), [lines, talk.seconds]);
  const { now, play } = useSaying(pieces, film);

  // Someone who comes from a search finds their word marked, and the words go along all the same
  const isFinding = find.isOpen && find.isOwn && Boolean(find.query.trim());
  const marks = useMemo(() => (pieces ? marksIn(pieces, find.marks) : new Map()), [pieces, find.marks]);
  const looked = useMemo(() => {
    const is = ({ line, n }) => line === find.looked.line && n === find.looked.n;
    const piece = find.looked && [...marks].find(([, here]) => here.some(is));
    return piece && { piece: piece[0], n: piece[1].findIndex(is) };
  }, [marks, find.looked]);

  const sheet = useRef(null);
  const place = useRef(null);
  const room = useRef(null);
  const list = useRef(null);
  const said = useRef(null);
  const opener = useRef(null);
  const hold = useRef(null);
  const close = useRef(null);
  const evening = useEvening({ sheet, place, film: page.film });
  const isEvening = evening.is === 'evening';
  // The words are drawn as one comes near what opens them, and stay
  const [isDrawn, setDrawn] = useState(false);
  const draw = () => setDrawn(true);
  const along = useWordsAlong({
    room, list, now, isOn: isEvening && Boolean(pieces), isHeld: isFinding, looked: looked?.piece, look: looked?.n, isPlaying: film.isPlaying,
  });

  // What pauses the film is a press away from the first; where a word is looked for on a phone, it isn't there
  const focusFirst = (focusVisible) => (hold.current.offsetParent ? hold : close).current.focus({ preventScroll: true, focusVisible });

  const open = () => {
    const byKeys = opener.current.matches(':focus-visible');
    const isNew = evening.is === 'day';
    draw();
    evening.fall();
    focusFirst(byKeys);
    if (!isNew) return;
    along.back();
    along.put(now);
    rise(room.current, list.current, said.current, now);
  };
  const leave = (byKeys) => {
    if (find.isOpen && find.isOwn) find.close();
    evening.leave();
    opener.current.focus({ preventScroll: true, focusVisible: byKeys });
  };

  // The same words don't stand in the film a second time
  const { subtitles } = film;
  useEffect(() => {
    if (!isEvening) return;
    subtitles(false);
    return () => subtitles(true);
  }, [isEvening, subtitles]);

  const goOn = () => (film.isPlaying ? film.pause() : film.isOn ? film.play() : film.play(film.second ?? 0));
  const press = useCallback((n) => { play(n); along.back(); }, [play, along.back]); // eslint-disable-line react-hooks/exhaustive-deps

  const keys = useRef(null);
  useEffect(() => {
    keys.current = (e) => {
      if (e.defaultPrevented || e.target.closest('dialog')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (find.isOpen && find.isOwn) stopFinding();
        else leave(true);
      }
      if (e.key === ' ' && !e.target.closest('button, input')) {
        e.preventDefault();
        goOn();
      }
    };
  });
  useEffect(() => {
    if (!isEvening) return;
    const heard = (e) => keys.current(e);
    document.addEventListener('keydown', heard);
    return () => document.removeEventListener('keydown', heard);
  }, [isEvening]);

  const onFocus = useKeysBack({ film: page.film, isOpen: isEvening, isThere: film.isOn, first: focusFirst });

  // Left finding, one stays where one was led
  const stopFinding = () => {
    if (isFinding && find.count) along.free();
    find.close();
  };

  // The other language: the light goes over, and the place is kept by its time
  const other = text.languages.find((one) => !one.isOn);
  const [isTurning, setTurning] = useState(false);
  const kept = useRef(null);
  const turn = () => {
    if (isTurning) return;
    setTurning(true);
    kept.current = pieces[along.isFree ? firstSeen(room.current, list.current) : now].at;
    requestAnimationFrame(() => afterTransitions(list.current, (motion) => motion.transitionProperty === 'opacity').then(other.choose));
  };
  const { put } = along;
  useLayoutEffect(() => {
    if (kept.current === null || !pieces) return;
    put(pieceAt(pieces, kept.current));
    kept.current = null;
    setTurning(false);
  }, [pieces, put]);

  const piece = pieces?.[now];
  return (
    <section className="read-dusk" aria-label={words.title}>
      <div className={cx('read-dusk__rest', isEvening && 'is-gone')}>
        {/* A press on the sentence does what the button does */}
        <div className="read-dusk__said" ref={said} onClick={open} onPointerEnter={draw}>
          {piece && (
            <Passing name={`${text.language} ${now}`} className="t-highlight" lang={text.language}>
              <Marked text={piece.text} marks={marks.get(now)?.map(({ mark }) => mark)} at={looked?.piece === now ? looked.n : undefined} />
            </Passing>
          )}
        </div>
        <WordButton ref={opener} aria-haspopup="dialog" onClick={open} onPointerEnter={draw} onFocus={draw}>
          {words.title}
        </WordButton>
      </div>

      {/* Without script all of it stands here */}
      <h2 className="read-dusk__name t-heading">{words.title}</h2>
      {!lines && <div className="read-dusk__built">{text.built}</div>}

      <div
        className={cx('read-dusk__night', isEvening && 'is-evening', find.isOpen && 'is-finding')}
        data-sky={isDay ? 'day' : 'night'}
        style={{ '--night': night }}
        ref={sheet}
        role="dialog"
        aria-label={words.title}
        inert={!isEvening}
        onFocus={onFocus}
      >
        <div className="read-dusk__valley">
          <img src={painting.src} alt="" decoding="async" loading="lazy" />
        </div>
        <div className="read-dusk__all">
          <div className="read-dusk__what">
            <p className="read-dusk__title t-body-s" lang={langOf(talk.title)}>{talk.title}</p>
            <p className="read-dusk__time t-meta">{say(words.at, { n: timeOf(film.second ?? 0), all: timeOf(talk.seconds) })}</p>
          </div>
          <div className="read-dusk__place" ref={place} />
          <PlayRing ref={hold} Face={FineRing} className="read-dusk__hold" film={film} of={talk.seconds} words={words} onPress={goOn} />
          <div className="read-dusk__tools">
            {find.isOpen ? (
              <FindIn words={words} find={{ ...find, close: stopFinding }} line />
            ) : (
              <>
                <WordButton ref={find.button} icon={<PenIcon name="search" />} onClick={find.open}>
                  {words.find}
                </WordButton>
                {other && (
                  <WordButton onClick={turn}>
                    <span className="visually-hidden">{words.readIn} </span>
                    <span lang={other.key}>{other.name}</span>
                  </WordButton>
                )}
              </>
            )}
          </div>
          <button type="button" className="read-dusk__close" ref={close} aria-label={words.toPage} onClick={(e) => leave(e.currentTarget.matches(':focus-visible'))}>
            <PenIcon name="close" />
          </button>
          <div className={cx('read-dusk__words no-bar', isTurning && 'is-turning')} ref={room}>
            {pieces && (isDrawn || evening.is !== 'day') && (
              <DuskWords
                key={text.language}
                ref={list}
                {...{ pieces, now, marks, looked, share, words }}
                language={text.language}
                isPlaying={film.isPlaying}
                isFull={along.isFree || isFinding}
                play={press}
                onReach={along.reach}
              >
                {text.isRaw && <p className="read-dusk__note t-meta">{words.raw}</p>}
              </DuskWords>
            )}
          </div>
          {along.isAway && (
            <button
              type="button"
              className="read-dusk__back t-body-s arrive"
              onClick={(e) => {
                focusFirst(e.currentTarget.matches(':focus-visible'));
                along.back();
              }}
            >
              {words.toNow}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** The class it puts on the page, for how the page is laid out around it. */
ReadDusk.root = 'read-dusk-page';

/** The same by day: his words in ink on the paper, over the ashram's valley as the footer has it. */
export const ReadValley = (given) => <ReadDusk {...given} isDay />;
ReadValley.root = ReadDusk.root;

const piecesSeen = (room, list) => {
  const { top, bottom } = room.getBoundingClientRect();
  return [...list.querySelectorAll('[data-piece]')].filter((piece) => {
    const at = piece.getBoundingClientRect();
    return at.bottom > top && at.top < bottom;
  });
};

/** The first sentence that can be seen well, by its number. */
const firstSeen = (room, list) => {
  const seen = piecesSeen(room, list);
  return Number((seen[1] ?? seen[0]).dataset.piece);
};

const letters = (el) => parseFloat(getComputedStyle(el).fontSize);

/** The words come with the evening. The sentence that stood under the film goes along with it to where it is lit; the
    others rise round it, one after another. */
function rise(room, list, said, now) {
  if (prefersReducedMotion()) return;
  const duration = ms('--dur-bloom');
  piecesSeen(room, list).forEach((piece, i) => {
    if (piece.dataset.piece === String(now)) {
      const from = said.querySelector('p:last-child').getBoundingClientRect();
      const to = piece.getBoundingClientRect();
      const size = letters(said.querySelector('p')) / letters(list);
      // Not out of the words' room, which would cut it
      const by = Math.max(from.left - to.left, -parseFloat(getComputedStyle(room).paddingLeft));
      const way = `translate(${by}px, ${from.top - to.top}px) scale(${size})`;
      piece.animate({ transform: [way, 'none'], transformOrigin: ['0 0', '0 0'] }, { duration, easing: token('--ease-unfold') });
      piece.animate({ opacity: [0, 1] }, { duration: duration / 2, delay: duration / 4, easing: token('--ease-tone'), fill: 'backwards' });
      return;
    }
    piece.animate(
      { opacity: [0, 1], transform: [`translateY(${RISE.by}px)`, 'none'] },
      { duration, delay: RISE.from + Math.min(i, RISE.most) * RISE.each, easing: token('--ease'), fill: 'backwards' },
    );
  });
}
