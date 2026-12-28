import './brush-switch.css';

const rim = 'M17 1 Q32 .2 45 1.1 C65 2 64 29.6 45 30.6 L17 31 C-5 31.6 -4 1.6 17 1Z';
const hollow = 'M16 4.3 Q29 3.4 44 4 C59 4 60 26.5 44 27 Q27 28 16 27.3 C.3 27 1.5 5.2 16 4.3Z';
const bead = 'M15 5.7 C21 5 26.3 9 26.5 15.5 C27 21.1 22 26.7 15.5 26.4 C2 26 2.4 7 15 5.7Z';

/** The bead catches the light as it crosses the wash of clay. */
export function BrushSwitch({ isOn }) {
  return (
    <svg className="brush-switch" data-on={isOn} width="30" height="16" viewBox="0 0 60 32" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={rim + hollow} />
      <g className="brush-switch__light">
        <path fill="var(--clay-600)" d={rim} />
        <path fill="var(--clay-500)" d="M3 13 Q6 2 17 2 L45 2 Q55 3 58 13 Q48 7 32 11 Q13 16 3 13" />
        <path fill="var(--pigment-gold)" d="M7 10 Q11 3 28 6 Q13 6 7 10 M9 11 Q12 8 18 8Z" />
      </g>
      <path fill="var(--ochre)" d="M2 11 Q5 .1 21 .1 L32 .6 Q8 .4 2 11 M29 31 Q53 30 57 21 Q54 33 29 31Z M44 32 Q51 32 55 28 Q52 32 44 32" />
      <g className="brush-switch__bead">
        <path fill="var(--ink-2)" d={bead} />
        <path className="brush-switch__light" fill="var(--paper-painted)" d={bead} />
        <path fill="var(--pigment-gold)" d="M7 19 Q10 25 19 23 Q23 22 25 18 C23 28 10 28 7 19 M8 12 Q10 6 18 7 Q12 8 8 12" />
      </g>
    </svg>
  );
}
