import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { Said } from '#components/talks/read/sheet/Said.jsx';
import { useHandAtRest } from '#components/talks/read/sheet/useHandAtRest.js';
import { useInk } from '#components/talks/read/sheet/useInk.js';
import { LEAVES_MS } from '#components/talks/read/sheet/useRoomLight.js';
import { useWordsAlong } from '#components/talks/read/sheet/useWordsAlong.js';
import { useSaying } from '#components/talks/read/useSaying.js';
import { lightAt } from '#components/talks/read/valley/hours.js';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import { timeOf } from '#lib/talks/tell.js';
import { readWords, words } from '../talks.js';
import '#components/talks/read/sheet/skies.css';
import '#components/talks/read/sheet/reading-sheet.css';
import '#components/talks/read/sheet/room.css';
import '#components/talks/read/sheet/flow-sheet.css';
import './theater.css';

const NO_MARKS = new Map();

/* TODO(component, mid): the site's theater is components/talks/theater/Theater.jsx on FlowSheet and Room
   (components/talks/read/sheet). This one writes that room again by hand (`reading-sky__*`, `reading__hold`, its own
   Arrow, the Esc key), so it is already another theater than the one on the page. Draw FlowSheet here with a stand-in for
   what it is given, and keep only what is tried: how it opens. */
/**
 * The theater as a piece shows it, over the page: the video, his words running by beside it or under it, and the valley under both,
 * which goes into the night as the video plays. It has the talk page's own room (components/talks/read/sheet/), with less to press:
 * the arrows, the ring, the time and the way out.
 * talk, film, pieces: whose it is, how it plays (useStandIn), what is said (useSaid)
 * lift:    useLift's;  sheet, place: its refs
 * opens:   how it comes over the page (theater.css): `light`, or out of what was pressed: `strip`, `card`; from: where that is on the screen
 * begins:  the hour of the evening it begins at, 0 (the day) to 1
 * marks:   words that are lit in what he says, as marksIn gives them (read/piecesOf.js)
 * onLeave(byKeys)
 */
export function Theater({ talk, film, pieces, lift, sheet, place, opens = 'light', from, begins = 0, marks = NO_MARKS, ref, onLeave }) {
  const room = useRef(null);
  const list = useRef(null);
  const isOpen = lift.is === 'there';
  const { now, play } = useSaying(pieces, film);
  const along = useWordsAlong({ room, list, now, isOn: isOpen && Boolean(pieces), isPlaying: film.isPlaying });
  const isAtRest = useHandAtRest(sheet, isOpen && film.isPlaying && !along.isAway);
  const { put } = along;
  const putNow = useEffectEvent(() => put(now));
  const leaveByKeys = useEffectEvent(() => onLeave(true));
  useLayoutEffect(() => {
    if (pieces && isOpen) putNow();
  }, [pieces, isOpen, put]);

  // It becomes evening once the video plays here. Until then it stands at the hour it begins at. One leaves it into the day, as on the talk's
  // page; but back into the band or the card it goes as it is
  const [isEvening, setEvening] = useState(false);
  const [hasSetOut, setHasSetOut] = useState(begins === 0);
  const goesOn = isOpen ? film.isPlaying : isEvening && opens !== 'light';
  if (goesOn !== isEvening) setEvening(goesOn);
  if (goesOn && !hasSetOut) setHasSetOut(true);
  const [sky, onLight] = useInk(sheet, { begins: lightAt(begins) });

  useEffect(() => {
    if (!isOpen) return undefined;
    const heard = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      leaveByKeys();
    };
    document.addEventListener('keydown', heard);
    return () => document.removeEventListener('keydown', heard);
  }, [isOpen]);

  const reading = useMemo(() => ({ given: { text: { language: talk.language }, film, words: readWords, talk }, pieces, now, marks, looked: null, press: play }), [talk, film, pieces, now, play, marks]);
  const step = (by) => {
    along.back();
    play(now + by);
  };
  return (
    <div
      ref={sheet}
      role="dialog"
      aria-label={`${words.theater.name}: ${talk.title}`}
      popover="manual"
      className={cx('theater reading reading-sky reading-sky--flow', `theater--${opens}`, isOpen && 'is-open', isAtRest && 'is-at-rest')}
      data-phase={isOpen ? film.is : undefined}
      data-sky={sky}
      style={from && { '--from': `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round ${from.round})` }}
    >
      <ValleyNight isNight={isEvening} isSoon lasts={isOpen ? undefined : LEAVES_MS} onLight={onLight} {...(!hasSetOut && { at: begins })} />
      <div className="reading-sky__all">
        <div className="reading-sky__film" ref={place} />
        <div className="reading-sky__row reading__hand">
          <span />
          <div className="reading-sky__hold">
            <Arrow by={-1} label={readWords.before} isOut={!pieces || now === 0} onPress={step} />
            <PlayRing
              ref={ref}
              Face={OpenCircle}
              className="reading__hold"
              film={film}
              of={talk.seconds}
              words={readWords}
              onPress={() => (film.isPlaying ? film.pause() : film.play())}
            />
            <Arrow by={1} label={readWords.next} isOut={!pieces || now >= pieces.length - 1} onPress={step} />
          </div>
          <span className="reading-sky__time t-meta" aria-hidden="true">
            <span className="reading-sky__now">{timeOf(film.second ?? 0)}</span>
            <span className="reading-sky__of">{timeOf(talk.seconds)}</span>
          </span>
        </div>
        <div className="reading-sky__words">
          <div className="reading-sky__room reading-sky__room--flows no-bar" ref={room}>
            {pieces && <Said ref={list} reading={reading} isFull={along.isFree} className="flow-sheet t-highlight arrive" />}
          </div>
          <div className="reading-sky__back">
            {along.isAway && (
              <button type="button" className="t-body-s arrive" onClick={along.back}>
                {readWords.toNow}
              </button>
            )}
          </div>
        </div>
      </div>
      <button type="button" className="reading__leave reading-sky__leave reading__hand" aria-label={readWords.toPage} onClick={(e) => onLeave(isByKeys(e))}>
        <PenIcon name="close" />
      </button>
    </div>
  );
}

const Arrow = ({ by, label, isOut, onPress }) => (
  <button type="button" className={cx('reading-sky__arrow', by < 0 && 'reading-sky__arrow--before')} aria-label={label} aria-disabled={isOut || undefined} onClick={() => isOut || onPress(by)}>
    <ArrowIcon />
  </button>
);
