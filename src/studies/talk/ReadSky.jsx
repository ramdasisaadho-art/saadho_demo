import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { pieceAt } from './piecesOf.js';
import { Find, Hold, Leave, marksOf, Other, ReadingSheet, ToNow, Valley } from './ReadingSheet.jsx';
import { useReadingSheet } from './useReadingSheet.js';
import { useSteps } from './useSteps.js';
import { useWordLight } from './useWordLight.js';
import './read-sky.css';

/** From the largest: the first in which a sentence has room between the film and the hills. */
const SIZES = ['t-title-s', 't-statement-m', 't-highlight', 't-statement-s'];

/**
 * One sentence in the open sky: the film, and between it and the valley's peaks only what is being said, large, as a line of
 * a poem, with the flame over it. It is there whole as he begins it, and the light goes along its words with his voice.
 * What was said before and what comes after pass through the flame, a few words of each: they are there with the hand, and
 * a press on them, the wheel, a finger or the arrows turn to them while he goes on (useSteps).
 * sky: what it is read under (skies.css): `valley`, the footer's by day, or `dusk`
 */
export function ReadSky({ sky = 'valley', ...given }) {
  const { painting, night } = useTalksContext().words.skies[sky];
  const { words, text, share, find } = given;
  const latest = useRef(null);
  const toNow = useCallback(() => latest.current?.back(), []);
  const turn = (by) => () => (isLed ? find.step(by) : latest.current.step(by));
  const reading = useReadingSheet(given, {
    toNow,
    opened: toNow,
    comes: true,
    keys: { ArrowUp: turn(-1), ArrowLeft: turn(-1), ArrowDown: turn(1), ArrowRight: turn(1) },
  });
  const { pieces, now, marks, looked, isFinding, isOpen, isDrawn, place, press } = reading;
  // One is led to the word looked for; who comes from a search, until the film plays
  const found = looked && (isFinding || (find.isOpen && !given.film.isOn)) ? looked.piece : null;
  const isLed = isFinding || found !== null;
  const room = useRef(null);
  const steps = useSteps({ room, now, most: (pieces?.length ?? 1) - 1, isOn: isOpen && !isLed });
  useLayoutEffect(() => {
    latest.current = steps;
  });

  // In the other language one stays where one had turned to; its sentences are others, but their times are the same
  const [read, setRead] = useState(pieces);
  if (read !== pieces) {
    setRead(pieces);
    if (read && pieces && steps.isAway) steps.go(pieceAt(pieces, read[steps.at].at));
  }
  // Left finding, one stays where one was led
  const [led, setLed] = useState(null);
  if (led !== found) {
    setLed(found);
    if (found === null && isOpen && !find.isOpen) steps.go(led);
  }

  const shown = found ?? steps.at;
  const isNow = shown === now;
  const isAway = !isNow && !find.isOpen;
  const piece = pieces?.[shown];
  const beside = { words, lang: text.language, isOut: isLed };
  return (
    <ReadingSheet reading={reading} isAway={isAway} isNamed sky={sky} night={night} className={cx('read-sky', isNow && 'is-now')}>
      <Valley painting={painting} className="read-sky__valley" />
      <div className="read-sky__mist reading__hand" />
      <div className="read-sky__all" ref={room} data-said-room>
        <div className="read-sky__film" ref={place} />
        <div className="read-sky__words">
          <div className="read-sky__thread">
            <Beside {...beside} side="before" label={words.before} n={shown - 1} piece={pieces?.[shown - 1]} onPress={() => steps.step(-1)} />
            <p className="read-sky__when t-meta" aria-hidden="true">
              <Ornament name="flame" className="read-sky__flame" />
              <span className="read-sky__time">{piece && timeOf(piece.at)}</span>
            </p>
            <Beside {...beside} side="after" label={words.next} n={shown + 1} piece={pieces?.[shown + 1]} onPress={() => steps.step(1)} />
          </div>
          {piece && isDrawn && (
            <Ink
              name={`${text.language} ${shown}`}
              lang={text.language}
              text={piece.text}
              isSaid={isNow && given.film.isPlaying}
              from={piece.at}
              to={pieces[shown + 1]?.at ?? given.talk.seconds}
              clock={given.film.clock}
              marks={marksOf(marks, shown)}
              looked={looked?.piece === shown ? looked.n : undefined}
              playFrom={say(words.playFrom, { time: timeOf(piece.at) })}
              onPlay={() => press(shown)}
              shareLine={words.shareLine}
              onShare={share && ((e) => share(e.currentTarget, { at: Math.floor(piece.at), text: piece.text }))}
            />
          )}
        </div>
      </div>
      <div className={cx('read-sky__foot reading__hand', isAway && 'is-away')} data-yields>
        {isAway ? <ToNow ref={find.button} reading={reading} onBack={steps.back} /> : <Find reading={reading} />}
        <Hold reading={reading} />
        {!isAway && <Other reading={reading} />}
      </div>
      <Leave reading={reading} className="read-sky__leave reading__hand" />
    </ReadingSheet>
  );
}

/** The class it puts on the page, for how the page is laid out around it. */
ReadSky.root = 'read-sky-page';

/** The same at dusk. */
export const ReadSkyDusk = (given) => <ReadSky {...given} sky="dusk" />;
ReadSkyDusk.root = ReadSky.root;

/** The end of what was said before, or the beginning of what comes after, on the flame's line. */
const Beside = ({ side, label, words, lang, n, piece, isOut, onPress }) => (
  <button type="button" className={cx(`read-sky__beside read-sky__beside--${side} reading__hand t-body-s`, (isOut || !piece) && 'is-out')} data-yields inert={isOut || !piece} onClick={onPress}>
    <ArrowIcon />
    <span className="visually-hidden">{label}: </span>
    <span className="read-sky__few" lang={lang}>
      <span key={`${lang} ${n}`}>{piece?.text}</span>
    </span>
  </button>
);

/** A sentence that comes as the one before it goes up like breath; while it is said (isSaid) the light goes along its words. */
function Ink({ name, lang, text, isSaid, from, to, clock, marks, looked, playFrom, onPlay, shareLine, onShare }) {
  const [shown, setShown] = useState([{ name, text, lang }]);
  const last = shown.at(-1);
  if (last.name !== name) setShown([last, { name, text, lang }]);
  const root = useRef(null);
  const said = useRef(null);
  // With words found in it, what is lit is those
  useWordLight(said, { text, isSaid: isSaid && !marks, from, to, clock });

  // As large as it can stand, and again in another room, or once its letters are there
  useLayoutEffect(() => {
    const room = root.current;
    const words = room.querySelector('.read-sky__said:not(.is-gone) > .read-sky__lines');
    const fit = () => {
      for (const size of SIZES) {
        words.classList.remove(...SIZES);
        words.classList.add(size);
        if (words.offsetHeight <= room.clientHeight) break;
      }
      // Where its last line ends: the share sign stands there
      const letters = document.createRange();
      letters.selectNodeContents(words.querySelector('p'));
      const end = [...letters.getClientRects()].at(-1);
      const { left, top } = room.getBoundingClientRect();
      room.style.setProperty('--read-sky-end', `${Math.round(end.right - left)}px`);
      room.style.setProperty('--read-sky-foot', `${Math.round(end.bottom - top)}px`);
    };
    fit();
    const seen = new ResizeObserver(fit);
    [room, words].forEach((one) => seen.observe(one));
    return () => seen.disconnect();
  }, [name]);

  return (
    <div className="read-sky__ink" ref={root} aria-live="off">
      <div className="read-sky__sentence" data-yields>
        {shown.map((one) => (
          <div key={one.name} className={cx('read-sky__said', one.name !== name && 'is-gone')} lang={one.lang} aria-hidden={one.name !== name || undefined}>
            {/* Its size is written on it as it is measured (above), so React must have no more to say about this one */}
            <div className="read-sky__lines">
              <button type="button" className="visually-hidden read-sky__play" tabIndex={one.name === name ? 0 : -1} aria-label={playFrom} onClick={onPlay} />
              <p ref={one.name === name ? said : undefined} data-piece={one.name === name ? 'shown' : undefined} onClick={() => window.getSelection().isCollapsed && onPlay()}>
                {one.name === name && marks ? <Marked text={one.text} marks={marks} at={looked} /> : one.text.split(' ').map((word, i) => <span key={i}>{word} </span>)}
              </p>
            </div>
          </div>
        ))}
      </div>
      {/* One for all of them: what was opened from it stays where it is as he goes on */}
      {onShare && (
        <button type="button" className="read-sky__share reading__hand" aria-label={shareLine} onClick={onShare}>
          <PenIcon key={name} name="share" />
        </button>
      )}
    </div>
  );
}
