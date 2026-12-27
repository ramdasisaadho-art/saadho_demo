import { useId } from 'react';
import { CUTOUTS } from '#components/icons/playRing.js';
import './open-circle.css';

/** The drawing in the reader's PlayRing. The bead and the opening travel together.
 * The centre always says what a press will do, including replay after the last word. */
export function OpenCircle({ mode, isLed, isRound, arrive }) {
  const id = useId();

  return (
    <svg className="open-circle" data-mode={mode} data-seeking={isLed || undefined} data-waiting={isRound || undefined} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="var(--lamp)" />
          <stop offset=".42" stopColor="var(--line)" />
          <stop offset="1" stopColor="var(--sign-lit, var(--clay-700))" />
        </linearGradient>
      </defs>
      <g className="open-circle__place">
        <g className="open-circle__brush" fill={`url(#${id})`}>
          <path d="M68 11C43 -2 12 16 10 45Q10 36 14 30C3 54 19 85 46 88L38 86C61 92 84 77 89 55L88 63Q92 52 90 39L92 44 90 34 94 44 93 35C101 62 84 89 60 94L66 91C42 101 12 85 6 61L8 65C-2 41 12 8 43 5L37 7Q54 3 68 11Z" />
          <path d="M17 74C-1 48 21 5 57 10 29 8 5 41 17 74ZM76 78Q90 64 87 43 92 67 76 78ZM5 35Q9 16 33 7 11 13 5 35ZM51 97Q78 95 91 73 79 97 51 97ZM86 35 87 40 88 37Z" opacity=".72" />
          <path d="M12 28Q2 47 14 67 5 49 12 28ZM90 70Q83 85 67 90Q82 84 90 70Z" fill="var(--ground)" opacity=".75" />
          <circle className="open-circle__pool" cx="78" cy="17" r="9" fill="var(--pigment-gold)" />
          <circle className="open-circle__wait" cx="78" cy="17" r="8" fill="var(--light)" onAnimationIteration={arrive} onAnimationEnd={arrive} />
          <g className="open-circle__bead">
            <path d="M72 17C72 10 83 9 84 16 85 23 75 26 72 19Z" fill="var(--pigment-gold)" />
            <path d="M73 18Q76 24 83 18C81 24 74 24 73 18Z" />
          </g>
        </g>
      </g>

      <g fill="var(--drawn)">
        <g className="open-circle__play">
          <g className="open-circle__tip">
            <path d={CUTOUTS.play} />
            <path d={CUTOUTS.grain} opacity=".64" />
          </g>
        </g>
        <g className="open-circle__pause">
          <path d={CUTOUTS.left} />
          <path d={CUTOUTS.right} />
        </g>
        <path className="open-circle__stop" d={CUTOUTS.stop} />
      </g>
    </svg>
  );
}
