import { useEffect, useImperativeHandle, useRef } from 'react';
import { useAway, useRingPlace, useRounds } from '#components/talks/usePlayRing.js';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import './play-press.css';

/** A press sends one breath of light out, as a ripple from a drop. */
const RIPPLE = { opacity: [0.8, 0.4, 0], scale: ['0.8', 'calc(0.8 + 0.4 * var(--motion))', 'calc(0.8 + 0.7 * var(--motion))'] };

/* TODO(component, mid): this is components/talks/PlayRing.jsx as it was before it took a `Face`: the same hooks, ripples,
   classes and names read aloud. Make the five drawings here (ink, lamp, moon, strings, water) Faces of PlayRing, as
   OpenCircle and ClaySeal are, and drop this file and play-press.css: about 80 lines, and what is tried here behaves as
   the button on the site does. */
/**
 * What the five play buttons have in common: the button itself, what it is told of the film, the light behind it and
 * what a press sends out. What is drawn on it is the children's. They follow its classes (is-begun, is-playing,
 * is-waiting, is-round, is-over, is-led) and --play-press-at, how much of the talk is over, 0 to 1.
 *
 * film, of, words, onPress, className, ref: as PlayRing has them (components/talks/PlayRing.jsx)
 * name: the button's own class
 */
export function PlayPress({ name, film, of, words, onPress, className, ref, children }) {
  const { isOn, isPlaying, isWaiting, isOver, second } = film;
  const button = useRef(null);
  const sign = useRef(null);
  const ripples = useRef([]);
  const turn = useRef(0);
  const { at, isLed } = useRingPlace({ at: isOver ? 1 : (second ?? 0) / of, of, ring: button });
  const { isRound, arrive } = useRounds(isWaiting, isLed);
  const isAway = useAway(button);
  useImperativeHandle(ref, () => button.current);

  // Reduced motion: the sign doesn't change its shape, it is another, and its light comes up
  const was = useRef(isPlaying);
  useEffect(() => {
    if (was.current !== isPlaying && prefersReducedMotion()) sign.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    was.current = isPlaying;
  }, [isPlaying]);

  const press = () => {
    // The one before may still be on its way out
    turn.current = 1 - turn.current;
    ripples.current[turn.current].animate(RIPPLE, { duration: ms('--dur-settle'), easing: token('--ease-bloom') });
    onPress();
  };

  return (
    <button
      type="button"
      ref={button}
      className={cx(
        'play-press',
        name,
        (isOn || isOver || second > 0) && 'is-begun',
        isPlaying && 'is-playing',
        isWaiting && 'is-waiting',
        isOver && 'is-over',
        isLed && 'is-led',
        isRound && 'is-round',
        isAway && 'is-away',
        className,
      )}
      style={{ '--play-press-at': at }}
      aria-label={isPlaying ? words.pause : isOver ? words.again : words.play}
      onClick={press}
      onAnimationIteration={(e) => e.animationName.endsWith('-waits') && arrive()}
      onAnimationEnd={(e) => e.animationName.endsWith('-waits') && arrive()}
    >
      <span className="play-press__light" />
      <span className="play-press__breath" />
      {[0, 1].map((n) => (
        <span key={n} className="play-press__ripple" ref={(el) => void (ripples.current[n] = el)} />
      ))}
      <span className="play-press__sign" ref={sign}>
        {children}
      </span>
    </button>
  );
}
