import { useEffect, useRef } from 'react';
import { RING, SAIL, STROKES } from '#components/icons/playRing.js';
import { useIconDesign } from '#components/icons/iconDesign.jsx';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { useAway, useRingPlace, useRounds } from './usePlayRing.js';
import './play-ring.css';

/** A press sends one ripple out from the ring, as from a drop in still water. */
const RIPPLE = { opacity: [0.9, 0.5, 0], scale: ['1', 'calc(1 + 0.32 * var(--motion))', 'calc(1 + 0.6 * var(--motion))'] };

/**
 * Play and pause. The button owns the press, light and progress shared by the drawings.
 *
 * film:    { isPlaying, isWaiting, isOver, isOn, second }, as a page has it (usePlaying)
 * of:      how long the talk is, in seconds
 * words:   { play, pause, again }, read aloud: what a press does
 * onPress: () => void
 * Face:    the drawing, given playback mode and progress. Its buttonStyle may set the ground and corners.
 * Where it stands is the parent's to say, and its size and colours (play-ring.css).
 */
export function PlayRing({ film, of, words, onPress, className, ref, Face: own = FineRing }) {
  const Face = useIconDesign('reader') ?? own;
  const { isOn, isPlaying, isWaiting, isOver, second } = film;
  const mode = isOver ? 'stopped' : isPlaying ? 'playing' : isOn || second > 0 ? 'paused' : 'ready';
  const ring = useRef(null);
  const ripples = useRef([]);
  const turn = useRef(0);
  const { at, isLed } = useRingPlace({ at: isOver ? 1 : (second ?? 0) / of, of, ring });
  const { isRound, arrive } = useRounds(isWaiting, isLed);
  const isAway = useAway(ring);

  const press = () => {
    // The one before may still be on its way out
    turn.current = 1 - turn.current;
    ripples.current[turn.current].animate(RIPPLE, { duration: ms('--dur-settle'), easing: token('--ease-bloom') });
    onPress();
  };

  return (
    <button
      type="button"
      ref={ref}
      className={cx(
        'play-ring',
        (isOn || isOver || second > 0) && 'is-begun',
        isPlaying && 'is-playing',
        isWaiting && 'is-waiting',
        isOver && 'is-over',
        isLed && 'is-led',
        isRound && 'is-round',
        isAway && 'is-away',
        className,
      )}
      style={{ '--at': at, ...Face.buttonStyle }}
      aria-label={isPlaying ? words.pause : isOver ? words.again : words.play}
      onClick={press}
    >
      <span className="play-ring__light" />
      <span className="play-ring__breath" />
      <span className="play-ring__invite" />
      {[0, 1].map((n) => (
        <span key={n} className="play-ring__ripple" ref={(el) => void (ripples.current[n] = el)} />
      ))}
      <span className="play-ring__all" ref={ring}>
        <Face mode={mode} isLed={isLed} isRound={isRound} arrive={arrive} />
      </span>
    </button>
  );
}

/* TODO(component, mid): every page gives OpenCircle as `Face`; this drawing is the default and is sent with each talk,
   with its half of play-ring.css (line, thread, round, trail, bead, sign) and three drawings of
   components/icons/playRing.js. Only studies/talk/ReadDusk.jsx, playground/play-ring and playground/reading (whose Hold
   names no Face) show it. Move it to src/studies/talk with that CSS, make `Face` required, and name it in those. */
/** The fine line and bead used by the older evening study. */
function FineRing({ mode, arrive }) {
  const isPlaying = mode === 'playing';
  const sign = useRef(null);
  // Reduced motion: the sign doesn't change its shape, it is another, and its light comes up
  const was = useRef(isPlaying);
  useEffect(() => {
    if (was.current !== isPlaying && prefersReducedMotion()) sign.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    was.current = isPlaying;
  }, [isPlaying]);

  return (
    <>
      <svg className="play-ring__line" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
        {RING.map((d) => <path key={d} d={d} pathLength="100" />)}
        <g className="play-ring__thread">
          {RING.map((d) => <path key={d} d={d} pathLength="100" />)}
        </g>
      </svg>
      <span className="play-ring__round" onAnimationIteration={arrive} onAnimationEnd={arrive}>
        <span className="play-ring__trail" />
        <span className="play-ring__bead" />
      </span>
      <span className="play-ring__sign" ref={sign}>
        {SAIL.map((sail, n) => <span key={sail} style={{ '--sail': sail, '--stroke': STROKES[n] }} />)}
      </span>
    </>
  );
}
