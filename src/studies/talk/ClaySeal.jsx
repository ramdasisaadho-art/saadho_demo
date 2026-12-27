import { useId } from 'react';
import { CUTOUTS } from '#components/icons/playRing.js';
import './clay-seal.css';

/** The stamped alternative for PlayRing. The gold mark follows the same time as the open circle's bead. */
export function ClaySeal({ mode, isLed, isRound, arrive }) {
  const id = useId();

  return (
    <svg className="clay-seal" data-mode={mode} data-seeking={isLed || undefined} data-waiting={isRound || undefined} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-ink`} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="var(--pigment-sindoor)" />
          <stop offset=".42" stopColor="var(--clay-500)" />
          <stop offset="1" stopColor="var(--seal-shadow)" />
        </linearGradient>
        <linearGradient id={`${id}-light`}>
          <stop stopColor="var(--pigment-apricot)" stopOpacity="0" />
          <stop offset=".55" stopColor="var(--paper-dawn)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--pigment-apricot)" stopOpacity="0" />
        </linearGradient>
        <path id={`${id}-stamp`} d="M10 21Q10 11 19 10L47 9 43 11 77 9Q90 8 90 19L91 49 89 47 90 77Q91 89 80 90L49 89 54 91 24 90Q10 91 10 79L11 53 9 59Z" />
        <clipPath id={`${id}-edge`}>
          <use href={`#${id}-stamp`} />
        </clipPath>
      </defs>
      <g transform="rotate(-5 50 50)">
        <g className="clay-seal__stamp" fill={`url(#${id}-ink)`}>
          <use href={`#${id}-stamp`} />
          <path d="M7 44 6 21Q6 7 20 7L66 6 51 8 20 9Q8 8 8 23ZM93 26 94 72Q95 95 77 93L28 94 33 92 74 92Q93 94 92 79ZM8 75 8 82 5 78ZM73 6 82 6 75 8Z" opacity=".72" />
          <g clipPath={`url(#${id}-edge)`}>
            <g className="clay-seal__light">
              <rect x="-68" y="4" width="68" height="90" transform="skewX(-21)" fill={`url(#${id}-light)`} />
            </g>
          </g>
          <path d="M17 34Q15 16 23 17L70 15M83 29 84 73Q84 84 77 84L41 83M17 52Q15 74 19 81L27 82" stroke="var(--paper-dawn)" strokeWidth="1.6" fill="none" opacity=".8" />
          <path d="M18 24 19 43 20 27ZM25 86 50 85 29 84ZM78 13 82 14 80 18ZM13 65 14 73 12 76ZM62 19 73 18 67 20Z" fill="var(--paper-dawn)" opacity=".65" />
          <g className="clay-seal__progress" fill="var(--pigment-gold)">
            <path className="clay-seal__line" d="M21 82Q45 80.5 79 83L78 85Q44 84 21 84Z" />
            <g className="clay-seal__place">
              <ellipse className="clay-seal__ember" cx="21" cy="83" rx="7" ry="5" />
              <path d="M17 83Q18 79 22 80 26 80 24 85 18 88 17 83Z" fill="var(--paper-painted)" />
            </g>
          </g>
        </g>
      </g>

      <g fill="var(--paper-painted)">
        <g className="clay-seal__play">
          <path d={CUTOUTS.play} />
          <path d={CUTOUTS.grain} opacity=".64" />
        </g>
        <g className="clay-seal__pause">
          <path d={CUTOUTS.left} />
          <path d={CUTOUTS.right} />
        </g>
        <path className="clay-seal__stop" d={CUTOUTS.stop} />
        <circle className="clay-seal__wait" cx="50" cy="50" r="26" fill="var(--paper-dawn)" onAnimationIteration={arrive} onAnimationEnd={arrive} />
      </g>
    </svg>
  );
}

ClaySeal.buttonStyle = { '--disc': 'transparent', '--play-ring-corner': 'var(--r-sm)' };
