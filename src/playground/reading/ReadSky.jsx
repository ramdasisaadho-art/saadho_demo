import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { Find, Hold, Leave, marksOf, Other, ReadingSheet, ToNow, Valley } from './ReadingSheet.jsx';
import { useReadingSheet } from './useReadingSheet.js';
import { useSteps } from './useSteps.js';
import './read-sky.css';

/** From the largest: the first in which a sentence has room between the film and the hills. */
const SIZES = ['t-title-s', 't-statement-m', 't-highlight', 't-statement-s'];

/**
 * One sentence in the open sky. The valley has the whole window; the film stands small and high over it, and between
 * them, in the empty sky, is only what is being said, large, as a line of a poem. The hand turns to the ones before and after
 * while he goes on (useSteps).
 */
export function ReadSky(given) {
  const back = useRef(null);
  const toNow = useCallback(() => back.current?.(), []);
  const by = useRef(null);
  const step = (n) => () => by.current?.(n);
  const reading = useReadingSheet(given, { toNow, opened: toNow, keys: { ArrowUp: step(-1), ArrowLeft: step(-1), ArrowDown: step(1), ArrowRight: step(1) } });
  const { pieces, now, marks, looked, isFinding, isOpen, isDrawn, place, press } = reading;
  const { words, text, painting, share } = given;
  const room = useRef(null);
  const steps = useSteps({ room, now, most: (pieces?.length ?? 1) - 1, isOn: isOpen && !isFinding });
  useLayoutEffect(() => {
    back.current = steps.back;
    by.current = steps.step;
  });

  // What a very long sentence lacks of room, the valley gives: it draws back, so that its peaks begin where the words end
  const [far, setFar] = useState(1);
  const giveRoom = useCallback((lacks) => setFar(Math.max(0.6, 1 - lacks / (0.4 * window.innerHeight)).toFixed(3)), []);

  const shown = isFinding && looked ? looked.piece : steps.at;
  const isNow = shown === now;
  const isAway = !isNow && !given.find.isOpen;
  const piece = pieces?.[shown];
  return (
    <ReadingSheet reading={reading} className={cx('read-sky', isNow && 'is-now')} style={{ '--read-sky-far': far }}>
      <Valley painting={painting} className="read-sky__valley" />
      <div className="read-sky__all" ref={room} data-said-room>
        <div className="read-sky__film" ref={place} />
        <p className="read-sky__when t-meta" aria-hidden="true">
          <Ornament name="flame" className="read-sky__flame" />
          <span className="read-sky__time">{piece && timeOf(piece.at)}</span>
        </p>
        <div className="read-sky__room">
          {piece && isDrawn && (
            <Ink
              name={`${text.language} ${shown}`}
              onLack={giveRoom}
              lang={text.language}
              text={piece.text}
              marks={marksOf(marks, shown)}
              looked={looked?.piece === shown ? looked.n : undefined}
              playFrom={say(words.playFrom, { time: timeOf(piece.at) })}
              onPlay={() => press(shown)}
              shareLine={words.shareLine}
              onShare={share && ((e) => share(e.currentTarget, { at: Math.floor(piece.at), text: piece.text }))}
            />
          )}
        </div>
        <div className={cx('read-sky__foot reading__hand', isAway && 'is-away')}>
          {isAway ? <ToNow reading={reading} onBack={steps.back} /> : <Find reading={reading} />}
          <Hold reading={reading} />
          {!isAway && <Other reading={reading} />}
        </div>
        <Leave reading={reading} className="read-sky__leave reading__hand" />
      </div>
    </ReadingSheet>
  );
}

/** The classes it puts on the page: the page is laid out as `dusk` has it. */
ReadSky.root = 'read-dusk-page';

/** A sentence that comes into ink word after word, as one before it goes like breath. */
function Ink({ name, onLack, lang, text, marks, looked, playFrom, onPlay, shareLine, onShare }) {
  const [shown, setShown] = useState([{ name, text, lang }]);
  const last = shown.at(-1);
  if (last.name !== name) setShown([last, { name, text, lang }]);
  const root = useRef(null);

  // As large as it can stand, and again in another room
  useLayoutEffect(() => {
    const room = root.current;
    const fit = () => {
      const words = room.querySelector('.read-sky__said:last-child > .read-sky__lines');
      for (const size of SIZES) {
        words.classList.remove(...SIZES);
        words.classList.add(size);
        if (words.offsetHeight <= room.clientHeight) break;
      }
      onLack(Math.max(0, words.offsetHeight - room.clientHeight));
      // Lines set even are narrower than the room they were given: the share sign asks where the last one ends
      const said = document.createRange();
      said.selectNodeContents(words.querySelector('p'));
      const end = [...said.getClientRects()].at(-1);
      if (end) words.style.setProperty('--read-sky-end', `${Math.round(end.right - words.getBoundingClientRect().left)}px`);
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(room);
    return () => seen.disconnect();
  }, [name, onLack]);

  return (
    <div className="read-sky__ink" ref={root} aria-live="off">
      {shown.map((one) => (
        <div key={one.name} className={cx('read-sky__said', one.name !== name && 'is-gone')} lang={one.lang} aria-hidden={one.name !== name || undefined}>
          {/* Its size is written on it as it is measured (above), so React must have no more to say about this one */}
          <div className="read-sky__lines">
            <button type="button" className="visually-hidden read-sky__play" tabIndex={one.name === name ? 0 : -1} aria-label={playFrom} onClick={onPlay} />
            <p data-piece={one.name === name ? 'shown' : undefined} onClick={() => window.getSelection().isCollapsed && onPlay()}>
              {one.name === name && marks ? <Marked text={one.text} marks={marks} at={looked} /> : one.text.split(' ').map((word, i) => <span key={i} style={{ '--read-sky-n': i }}>{word} </span>)}
            </p>
            {onShare && one.name === name && (
              <button type="button" className="read-sky__share reading__hand" aria-label={shareLine} onClick={onShare}>
                <PenIcon name="share" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
