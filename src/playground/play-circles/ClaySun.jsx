import { useId } from 'react';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { bead } from './drawings.jsx';
import './clay-sun.css';

const rim = {
  bead,
  strokes: (
    <>
      <path d="M66 10C40 4 18 16 10 39C4 63 22 91 49 92Q78 92 91 63C80 102 24 107 8 66C-6 30 31 -6 66 10Z" />
      <path fill="var(--lamp)" d="M21 19Q42 0 67 11Q42 6 21 19ZM87 26Q100 47 90 68Q96 50 87 26Z" />
    </>
  ),
};

/** Only the rim follows time. Two sloping cuts across the cream brush marks make
 * a single play sign. They lift as the marks part, even if a press is reversed. */
export function ClaySun({ mode, ...progress }) {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  return (
    <OpenCircle {...progress} mode={mode} drawn={rim}>
      <svg className="clay-sun" data-mode={mode} viewBox="0 0 100 100" focusable="false">
        <defs>
          <linearGradient id={`${id}-clay`} x2=".5" y2="1">
            <stop stopColor="var(--pigment-sindoor)" />
            <stop offset=".46" stopColor="var(--clay-500)" />
            <stop offset="1" stopColor="var(--clay-sun-shadow)" />
          </linearGradient>
          <radialGradient id={`${id}-dawn`}>
            <stop stopColor="var(--pigment-gold)" stopOpacity=".72" />
            <stop offset=".54" stopColor="var(--pigment-sindoor)" stopOpacity=".6" />
            <stop offset="1" stopColor="var(--pigment-sindoor)" stopOpacity="0" />
          </radialGradient>
          <path id={`${id}-print`} d="M49 14C66 12 85 28 86 48C87 67 71 86 50 86C29 87 14 70 14 51Q14 36 24 25L22 29Q32 15 49 14Z" />
          <clipPath id={`${id}-disc`}>
            <use href={`#${id}-print`} />
          </clipPath>
          <clipPath id={`${id}-above`}>
            <rect className="clay-sun__cut clay-sun__cut--top" x="0" y="31" width="100" height="90" />
          </clipPath>
          <clipPath id={`${id}-below`}>
            <rect className="clay-sun__cut clay-sun__cut--bottom" x="0" y="-21" width="100" height="90" />
          </clipPath>
        </defs>

        <use href={`#${id}-print`} fill={paint('clay')} />
        <g clipPath={paint('disc')}>
          <circle className="clay-sun__dawn" cx="44" cy="89" r="48" fill={paint('dawn')} />
          <path fill="var(--bark)" opacity=".22" d="M19 56Q27 81 54 81Q76 78 85 55C81 93 25 97 19 56Z" />
          <g className="clay-sun__rim" fill="var(--pigment-gold)">
            <path d="M21 40Q28 17 54 17Q31 20 21 40ZM18 48Q19 32 36 21Q22 31 18 48Z" />
            <path fill="var(--paper-dawn)" opacity=".8" d="M29 28Q39 18 52 17Q40 19 29 28Z" />
          </g>
        </g>

        <g fill="var(--paper-painted)" className="clay-sun__mark">
          <g clipPath={paint('above')}>
            <g clipPath={paint('below')}>
              <path className="clay-sun__stroke clay-sun__stroke--left" d="M37 31Q41 29 45.5 31L45.7 57 45.2 54 45.5 69Q41 71 37 69Q35.5 50 37 31Z" />
              <path className="clay-sun__stroke clay-sun__stroke--right" d="M54.5 31Q59 29 63 31Q64.5 48 63 69Q59 71 54.5 69L54 43 54.7 46Z" />
            </g>
          </g>
          <path className="clay-sun__grain" d="M35 38L35 60Q32 49 35 38ZM43 69L56 62L52 65Z" />
        </g>
      </svg>
    </OpenCircle>
  );
}
