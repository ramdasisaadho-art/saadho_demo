import { useId } from 'react';
import './open-circle.css';

/** The drawing in the reader's PlayRing. The bead and the opening travel together.
 * The centre always says what a press will do, including replay after the last word. */
export function OpenCircle({ film, isLed, isRound, arrive }) {
  const id = useId();
  const { isOver, isPlaying, isOn, second } = film;
  const mode = isOver ? 'stopped' : isPlaying ? 'playing' : isOn || second > 0 ? 'paused' : 'ready';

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
            <path d="M40 32Q44 33 52 38L50 36Q63 44 68 50Q61 57 40 68C37 60 37 41 40 32Z" />
            <path d="M37 38 36 57 35 48ZM43 68 56 60 47 67Z" opacity=".64" />
          </g>
        </g>
        <g className="open-circle__pause">
          <path d="M37 34Q41 31 45 34L45 60 44 66Q39 68 37 66L36 43 38 49Z" />
          <path d="M55 35Q58 31 63 34L64 59 63 55 62 66Q58 69 55 66L56 48Z" />
        </g>
        <path className="open-circle__stop" d="M36 36Q41 34 55 35L52 36 64 35Q66 40 65 51L64 48 64 64Q60 66 49 65L50 64 36 65Q34 60 36 36Z" />
      </g>
    </svg>
  );
}
