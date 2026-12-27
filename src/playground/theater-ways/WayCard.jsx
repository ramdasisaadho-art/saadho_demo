import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { FaceCard, FaceTitle } from '#sections/Talks/card/FaceCard.jsx';
import { FaceFirst } from '#sections/Talks/card/FaceFirst.jsx';
import { FaceRises } from '#sections/Talks/card/FaceRises.jsx';
import { FaceTells } from '#sections/Talks/card/FaceTells.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import '#sections/Talks/card/card-lead.css';
import { words } from '../tools/shared/theater/talks.js';
import { Theater } from '../tools/shared/theater/Theater.jsx';
import { useLift } from '../tools/shared/theater/useLift.js';
import { useSaid } from '../tools/shared/theater/useSaid.js';
import { useStandIn } from '../tools/shared/theater/useStandIn.js';
import './way-card.css';

/**
 * A talk's card as the talks' page has it (CardDetails, CardLead), with a way into the theater. What the way is, is the version's:
 *   On     what it puts on the still;  Under: what stands under the video while it plays, in the place of the first lines
 *   Beside what stands at the end of the first lines, before anything plays;  Foot: at the foot of the opened card
 *   opens  how the theater comes over the page: `light`, `card`, or `strip`, out of what has `data-strip` as it is pressed
 *   begins the hour the theater's evening begins at
 *   leads  the still itself leads into the theater
 * Each of the drawings is given { talk, film, pieces, enter: onClick, way: a ref for the button that leads there, readOn: onClick, isLead }.
 * want: { where: 'rest' | 'here' | 'theater', at, isOpen, isHeld }: where a state of the piece wants it. onGo(where, isOpen): a press took it there
 */
export function WayCard({ talk, way: Way, isLead = false, want, onGo, goesThere = false }) {
  const face = useFace({ talk });
  const { isOpen, turn } = face;
  const film = useStandIn(talk);
  const holder = useRef(null);
  const sheet = useRef(null);
  const place = useRef(null);
  const ring = useRef(null);
  const wayIn = useRef(null);
  const byKeys = useRef(false);
  const [from, setFrom] = useState(null);
  // Asked back to its rest by a state of the piece, it stops once it is home; left by a press, it goes on
  const stops = useRef(false);
  const lift = useLift({ holder, sheet, place, onHome: () => stops.current && film.stop() });
  const isUp = lift.is !== 'home';
  const pieces = useSaid(talk, film.isOn || isUp);
  const latest = useRef(null);
  useLayoutEffect(() => {
    holder.current = face.card.current.querySelector('.face__film');
    latest.current = { want, film, lift, face };
  });

  const go = (keys, at) => {
    byKeys.current = keys;
    // The press is what lets a player begin with its sound, so it begins with that, before anything moves
    if (!film.isPlaying) film.play(at);
    setFrom(originOf(face.card.current, Way.opens));
    lift.open();
  };
  const enter = (e) => {
    go(isByKeys(e));
    onGo?.('theater');
  };
  const leave = (keys) => {
    byKeys.current = keys;
    stops.current = false;
    lift.leave();
    onGo?.('here');
  };

  // The keyboard goes in with the press, and comes back to what leads there
  const was = useRef('home');
  useEffect(() => {
    if (lift.is === 'there') ring.current.focus({ preventScroll: true, focusVisible: byKeys.current });
    if (lift.is === 'home' && was.current === 'leaving') (wayIn.current ?? holder.current.querySelector('iframe'))?.focus({ preventScroll: true, focusVisible: byKeys.current });
    was.current = lift.is;
    // The words that were read are folded behind the theater: one comes back to the video, which goes on
    if (lift.is === 'there' && isOpen) turn();
  }, [lift.is]); // eslint-disable-line react-hooks/exhaustive-deps

  // Read on: the video is held meanwhile (useFace does so for the page's own player)
  const wasPlaying = useRef(false);
  useEffect(() => {
    if (isUp) return;
    if (isOpen) {
      wasPlaying.current = film.isPlaying;
      if (film.isOn) film.pause();
    } else if (wasPlaying.current) film.play();
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // To the state that is asked for, by what a visitor would press
  const { where, at, isOpen: opens = false, isHeld = false } = want;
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
      if (where === 'theater' && lift.is !== 'there') go(false, film.isOn ? undefined : at);
      if (where !== 'theater' && opens !== face.isOpen) {
        // Nobody pressed: what is read then has no ring round it
        if (opens) holder.current.closest('[data-talk]').addEventListener('focusin', (e) => e.target.blur(), { once: true });
        face.turn();
      }
      if (isHeld) film.pause();
      else if (where === 'here' && film.isOn && !film.isPlaying && !opens) film.play();
    });
    return () => {
      isLeft = true;
    };
  }, [where, at, opens, isHeld]); // eslint-disable-line react-hooks/exhaustive-deps

  // Chosen over the list while it plays: it goes there at once
  const chosen = useRef(goesThere);
  useEffect(() => {
    // Not while React is drawing: the way there is drawn at once
    if (goesThere && !chosen.current && film.isOn && lift.is === 'home') queueMicrotask(() => go(false));
    chosen.current = goesThere;
  }, [goesThere]); // eslint-disable-line react-hooks/exhaustive-deps

  const player = goesThere ? { ...film.film, play: () => (go(false), onGo?.('theater')) } : { ...film.film, play: (at) => (film.play(at), onGo?.('here')) };
  const given = { talk, film, pieces, enter, way: wayIn, readOn: turn, isLead, isOpen, here: () => (film.play(0), onGo?.('here')) };
  const isHere = film.isOn;
  return (
    <FaceCard
      design={isLead ? 'lead' : 'details'}
      face={{ ...face, film: { talk, film: player, label: words.card.play } }}
      foot={
        <>
          <TalkOnward talk={talk} label={words.card.open} second />
          {Way.Foot && <Way.Foot {...given} way={undefined} />}
        </>
      }
      soon
    >
      {Way.On && (
        <div className={cx('way-card__on', (isHere || isOpen) && 'is-gone')} inert={isHere || isOpen}>
          <Way.On {...given} way={isHere ? undefined : wayIn} />
        </div>
      )}
      <FaceRises
        face={face}
        shut={
          <div className={cx('way-card__says', isHere && Way.Under && 'is-here', Way.Beside && 'has-beside')}>
            <div className="way-card__first" inert={isHere && Boolean(Way.Under)}>
              <FaceFirst face={face} />
              {Way.Beside && <Way.Beside {...given} way={isHere ? undefined : wayIn} />}
            </div>
            {Way.Under && (
              <div className="way-card__under" inert={!isHere || isOpen}>
                <Way.Under {...given} way={isHere ? wayIn : undefined} />
              </div>
            )}
          </div>
        }
        tells={{ hasBegun: true }}
      >
        <FaceTitle talk={talk} role={isLead ? 't-heading' : undefined} />
      </FaceRises>
      {isLead && (
        <div className="card-lead__on" inert={!isOpen}>
          <FaceTells face={face} goesOn ref={face.onward} />
        </div>
      )}
      {isUp && createPortal(<Theater {...{ talk, film, pieces, lift, sheet, place, from }} ref={ring} opens={Way.opens} begins={Way.begins} onLeave={leave} />, document.body)}
    </FaceCard>
  );
}

/** Where the theater opens out of, as distances from the window's edges. */
function originOf(card, opens) {
  if (!opens || opens === 'light') return null;
  const strips = opens === 'strip' ? [...card.querySelectorAll('[data-strip]')].filter((el) => !el.closest('[inert]')) : [];
  const el = strips[0] ?? card;
  const out = strips[0] ? 0 : parseFloat(getComputedStyle(card.querySelector('.face__in')).getPropertyValue('--out'));
  const { top, right, bottom, left } = el.getBoundingClientRect();
  return { top: Math.max(0, top - out), right: Math.max(0, window.innerWidth - right - out), bottom: Math.max(0, window.innerHeight - bottom - out), left: Math.max(0, left - out), round: strips[0] ? 'var(--r-md)' : 'var(--r-lg)' };
}
