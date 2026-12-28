import { useEffect, useRef } from 'react';
import { comesUp, prefersReducedMotion } from '#lib/motion.js';
import { RING, SAIL, STROKES } from './fineRing.js';
import './fine-ring.css';

/** The first drawing for PlayRing (its `Face`): a fine line, and a bead that leaves its thread on it as the talk goes on. */
export function FineRing({ mode, arrive }) {
  const isPlaying = mode === 'playing';
  const sign = useRef(null);
  // Reduced motion: the sign doesn't change its shape, it is another, and its light comes up
  const was = useRef(isPlaying);
  useEffect(() => {
    if (was.current !== isPlaying && prefersReducedMotion()) comesUp(sign.current);
    was.current = isPlaying;
  }, [isPlaying]);

  return (
    <>
      <svg className="fine-ring__line" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
        {RING.map((d) => <path key={d} d={d} pathLength="100" />)}
        <g className="fine-ring__thread">
          {RING.map((d) => <path key={d} d={d} pathLength="100" />)}
        </g>
      </svg>
      <span className="fine-ring__round" onAnimationIteration={arrive} onAnimationEnd={arrive}>
        <span className="fine-ring__bead" />
      </span>
      <span className="fine-ring__sign" ref={sign}>
        {SAIL.map((sail, n) => <span key={sail} style={{ '--sail': sail, '--stroke': STROKES[n] }} />)}
      </span>
    </>
  );
}
