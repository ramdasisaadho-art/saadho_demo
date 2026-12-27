import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { OpeningRow } from '#components/talks/rows/OpeningRow.jsx';
import { isByKeys } from '#lib/links.js';
import { afterTransitions } from '#lib/motion.js';
import { words } from '../tools/shared/theater/talks.js';
import { Theater } from '../tools/shared/theater/Theater.jsx';
import { useLift } from '../tools/shared/theater/useLift.js';
import { useSaid } from '../tools/shared/theater/useSaid.js';
import { useStandIn } from '../tools/shared/theater/useStandIn.js';

/** So long one looks at a row that has opened before a hand goes on, where the piece plays all of the way, in ms. */
const LOOKS = 1300;

/**
 * A linked talk's row as its page has it (OpeningRow), with a way into the theater. What the way is, is the version's: a function that
 * is given what is known here and returns what the row has room for (OpeningRow, `useWay`):
 *   { talk, film, pieces, isOpen, isOn, enter: onClick, way: a ref for the button that leads there }
 * One that goes in from the closed row comes back to the open one, its video playing. A talk without words has no way.
 * want: { isOpen, where: 'rest' | 'here' | 'theater', at, isHeld }: where a state of the piece wants it
 * onGo(where, isOpen): a press took it there
 */
export function WayRow({ talk, version, want, onGo }) {
  const film = useStandIn(talk);
  const [isOpen, setOpen] = useState(false);
  const holder = useRef(null);
  const sheet = useRef(null);
  const place = useRef(null);
  const ring = useRef(null);
  const wayIn = useRef(null);
  const byKeys = useRef(false);
  // Asked back to its rest by a state of the piece, it stops once it is home; left by a press, it goes on
  const stops = useRef(false);
  const lift = useLift({ holder, sheet, place, onHome: () => stops.current && film.stop() });
  const isUp = lift.is !== 'home';
  const pieces = useSaid(talk, !talk.isUnread && (film.isOn || isUp || isOpen));
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { film, lift, isOpen };
  });

  const go = (keys, at) => {
    byKeys.current = keys;
    // The press is what lets a player begin with its sound, so it begins with that, before anything moves
    if (!film.isPlaying) film.play(at);
    // As wide as the row will be: small as it is in the closed one, the player would be made for that
    lift.open(isOpen ? undefined : holder.current.parentElement.offsetWidth);
  };
  const enter = (e) => {
    go(isByKeys(e));
    onGo?.('theater');
  };
  const leave = (keys) => {
    byKeys.current = keys;
    stops.current = false;
    lift.leave();
    onGo?.('here', true);
  };

  /** Behind the theater it is open: one comes back to the video, which goes on. */
  useEffect(() => {
    if (lift.is !== 'there' || isOpen) return;
    const box = holder.current.firstElementChild;
    afterTransitions(box, (motion) => motion.effect.target === box).then(() => {
      if (latest.current.lift.is === 'there') flushSync(() => setOpen(true));
      // The page was laid for the closed row
      const { top, bottom } = holder.current.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight) holder.current.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }, [lift.is, isOpen]);

  // The keyboard goes in with the press, and comes back to what leads there
  const was = useRef('home');
  useEffect(() => {
    if (lift.is === 'there') ring.current.focus({ preventScroll: true, focusVisible: byKeys.current });
    if (lift.is === 'home' && was.current === 'leaving') (wayIn.current ?? holder.current.querySelector('iframe'))?.focus({ preventScroll: true, focusVisible: byKeys.current });
    was.current = lift.is;
  }, [lift.is]);

  // To the state that is asked for, by what a visitor would press; it isn't told as one of their presses
  const isAsked = useRef(false);
  const { where, at, isOpen: opens, isHeld = false } = want;
  useEffect(() => {
    let isLeft = false;
    let looks;
    const press = () => {
      isAsked.current = true;
      holder.current.parentElement.querySelector('.opening-row__turn').click();
      isAsked.current = false;
    };
    // Not while React is drawing, nor before there are letters
    document.fonts.ready.then(() => {
      if (isLeft) return;
      const { film, lift, isOpen } = latest.current;
      stops.current = where === 'rest';
      if (where === 'theater') {
        if (lift.is === 'there') return;
        if (isOpen || version.isStraight) go(false, film.isOn ? undefined : at);
        else {
          press();
          looks = setTimeout(() => latest.current.go(false, at), LOOKS);
        }
        return;
      }
      if (lift.is === 'there') lift.leave();
      else if (where === 'rest' && film.isOn) film.stop();
      if (lift.is === 'home' && opens !== isOpen) press();
      if (where !== 'here') return;
      if (!film.isOn) film.play(at);
      if (isHeld) film.pause();
      else if (film.isOn && !film.isPlaying) film.play();
    });
    return () => {
      isLeft = true;
      clearTimeout(looks);
    };
  }, [where, at, opens, isHeld]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    latest.current.go = go;
  });

  const turn = () => {
    setOpen(!isOpen);
    if (!isAsked.current) onGo?.('rest', !isOpen);
  };
  const given = { talk, film, pieces, isOpen, isOn: film.isOn, enter, way: wayIn };
  function useWay({ box }) {
    useLayoutEffect(() => {
      holder.current = box.current.parentElement;
    }, [box]);
    return {
      film: { talk, film: { ...film.film, play: (second) => (film.play(second), onGo?.('here', true)) }, label: words.card.play },
      ...(!talk.isUnread && version.draw(given)),
    };
  }
  return (
    <>
      <OpeningRow talk={talk} open={isOpen} onTurn={turn} soon useWay={useWay} />
      {isUp && createPortal(<Theater {...{ talk, film, pieces, lift, sheet, place }} ref={ring} onLeave={leave} />, document.body)}
    </>
  );
}
