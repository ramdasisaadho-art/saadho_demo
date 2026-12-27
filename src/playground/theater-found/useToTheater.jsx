import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isByKeys } from '#lib/links.js';
import { Theater } from '../tools/shared/theater/Theater.jsx';
import { useLift } from '../tools/shared/theater/useLift.js';
import { useSaid } from '../tools/shared/theater/useSaid.js';
import { useStandIn } from '../tools/shared/theater/useStandIn.js';
import { marksOf } from './finds.js';

/**
 * From a found talk's card into the theater and back, with a silent player in YouTube's place. On the site this is useTheater's
 * (components/talks/theater/).
 * face:  the card's (useFace);  asked: the words that were searched for: in the theater they are lit where he says them
 * want:  { where: 'rest' | 'here' | 'theater', at, isOpen }: where a state of the piece wants it;  onGo(where): a press took it there
 * Returns { film, enter(event, at), here(at), back: a ref for the button under the video, theater }.
 */
export function useToTheater({ talk, face, asked, want, onGo }) {
  const { isOpen } = face;
  const film = useStandIn(talk);
  const holder = useRef(null);
  const sheet = useRef(null);
  const place = useRef(null);
  const ring = useRef(null);
  const back = useRef(null);
  const byKeys = useRef(false);
  // Asked back to its rest by a state of the piece, it stops once it is home; left by a press, it goes on
  const stops = useRef(false);
  const lift = useLift({ holder, sheet, place, onHome: () => stops.current && film.stop() });
  const isUp = lift.is !== 'home';
  const pieces = useSaid(talk, !talk.isUnread && (film.isOn || isUp));
  const marks = useMarks(talk, asked, pieces);
  const latest = useRef(null);
  useLayoutEffect(() => {
    holder.current = face.card.current.querySelector('.face__film');
    latest.current = { film, lift, face };
  });

  const go = (at) => {
    // The press is what lets a player begin with its sound, so it begins with that, before anything moves
    if (at !== undefined || !film.isPlaying) film.play(at);
    lift.open();
  };
  const enter = (e, at) => {
    byKeys.current = isByKeys(e);
    go(at);
    onGo?.('theater');
  };
  const leave = (keys) => {
    byKeys.current = keys;
    stops.current = false;
    lift.leave();
    onGo?.('here');
  };

  // The keyboard goes in with the press, and comes back to what leads there while it plays
  const was = useRef('home');
  useEffect(() => {
    if (lift.is === 'there') ring.current.focus({ preventScroll: true, focusVisible: byKeys.current });
    if (lift.is === 'home' && was.current === 'leaving') back.current?.focus({ preventScroll: true, focusVisible: byKeys.current });
    was.current = lift.is;
    // Gone in from the open card, it is closed behind the theater: one comes back to the video
    if (lift.is === 'there' && isOpen) queueMicrotask(face.turn);
  }, [lift.is]); // eslint-disable-line react-hooks/exhaustive-deps

  // While the details are read the video is held
  const wasPlaying = useRef(false);
  useEffect(() => {
    if (isUp) return;
    if (isOpen) {
      wasPlaying.current = film.isPlaying;
      if (film.isOn) film.pause();
    } else if (wasPlaying.current) film.play();
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // To the state that is asked for, by what a visitor would press
  const { where, at, isOpen: opens = false } = want;
  useEffect(() => {
    const { film, lift, face } = latest.current;
    let isLeft = false;
    // Not while React is drawing, nor before there are letters
    document.fonts.ready.then(() => {
      if (isLeft) return;
      stops.current = where === 'rest';
      if (where !== 'theater' && lift.is === 'there') lift.leave();
      else if (where === 'rest' && film.isOn) film.stop();
      if (where === 'here' && !film.isOn) film.play(at);
      if (where === 'theater' && lift.is !== 'there') go(film.isOn ? undefined : at);
      if (where === 'theater' || opens === face.isOpen) return;
      if (!opens) face.turn();
      else {
        // Nobody pressed: what is read then has no ring round it
        face.card.current.addEventListener('focusin', (e) => e.target.blur(), { once: true });
        face.door.current.click();
      }
    });
    return () => {
      isLeft = true;
    };
  }, [where, at, opens]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    film: { ...film.film, play: (at) => (film.play(at), onGo?.('here')) },
    isOn: film.isOn,
    enter,
    back,
    theater: isUp && createPortal(<Theater {...{ talk, film, pieces, marks, lift, sheet, place }} ref={ring} onLeave={leave} />, document.body),
  };
}

function useMarks(talk, asked, pieces) {
  const [marks, setMarks] = useState();
  useEffect(() => {
    if (!pieces) return undefined;
    let isHere = true;
    marksOf(talk, asked, pieces).then((all) => isHere && setMarks(all));
    return () => {
      isHere = false;
    };
  }, [talk, asked, pieces]);
  return marks;
}
