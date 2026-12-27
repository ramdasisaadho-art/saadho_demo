import { useId } from 'react';
import './play-mark.css';

// A low pair of petals, with the play sign in the place of the central bud.
function Lotus({ ink }) {
  return (
    <g fill={ink}>
      {['left', 'right'].map((side) => (
        <g key={side} transform={side === 'right' ? 'translate(100 0) scale(-1 1)' : undefined}>
          <g className="play-mark__petal">
            <path fillRule="evenodd" d="M48 73C26 72 9 56 4 27Q14 31 22 39L19 34Q37 44 48 73ZM42 68Q33 48 13 38C18 52 29 64 42 68Z" />
            <path d="M44 75Q23 75 3 63L12 65 6 61Q23 61 44 75ZM33 45Q40 52 46 65L39 54Z" opacity=".75" />
            <path d="M10 41Q16 55 24 59L21 56Q27 63 35 67Q17 59 10 41Z" fill="var(--pigment-apricot)" />
          </g>
        </g>
      ))}
      <path d="M5 76Q20 80 33 77C48 74 53 76 64 77Q81 80 95 74Q74 91 50 86L46 88Q23 88 5 76Z" />
      <path d="M20 79Q44 76 65 80L56 79 74 81Q39 79 20 79Z" fill="var(--pigment-gold)" />
    </g>
  );
}

function Seal({ ink }) {
  return (
    <g transform="rotate(-5 50 50)">
      <g className="play-mark__seal" fill={ink}>
        <path d="M10 21Q10 11 19 10L47 9 43 11 77 9Q90 8 90 19L91 49 89 47 90 77Q91 89 80 90L49 89 54 91 24 90Q10 91 10 79L11 53 9 59Z" />
        <path d="M7 44 6 21Q6 7 20 7L66 6 51 8 20 9Q8 8 8 23ZM93 26 94 72Q95 95 77 93L28 94 33 92 74 92Q93 94 92 79ZM8 75 8 82 5 78ZM73 6 82 6 75 8Z" opacity=".72" />
        <path d="M17 34Q15 16 23 17L70 15M83 29 84 73Q84 84 77 84L41 83M17 52Q15 74 19 81L27 82" stroke="var(--paper-dawn)" strokeWidth="1.6" fill="none" opacity=".8" />
        <path d="M18 24 19 43 20 27ZM25 86 50 85 29 84ZM78 13 82 14 80 18ZM13 65 14 73 12 76ZM62 19 73 18 67 20Z" fill="var(--paper-dawn)" opacity=".65" />
      </g>
    </g>
  );
}

function Valley({ sun }) {
  return (
    <>
      <g className="play-mark__sun">
        <path d="M17 60C9 35 26 13 49 12 76 10 91 34 83 60Q57 76 17 60Z" fill={sun} />
        <path d="M12 42C15 21 40 2 64 12Q27 4 12 42ZM75 17Q87 23 87 42Q85 27 75 17Z" fill="var(--pigment-apricot)" />
      </g>
      <path d="M1 56 10 53 19 57 26 52 46 68 60 61 70 64 83 49 97 57 90 56 75 71 52 75 20 69Z" fill="var(--ridge)" opacity=".55" />
      <path d="M0 62 10 58 19 64 27 61 42 72 57 70 71 59 75 62 83 54 100 60 93 61 85 65 91 64 69 74 51 78 20 71 27 71Z" fill="var(--ridge)" />
      <path d="M8 72Q29 70 47 77L64 73 57 76 89 68C71 78 62 85 46 82L50 84Q31 82 8 72Z" fill="var(--peak)" />
      <path d="M30 87Q44 82 70 85L52 86 61 87 40 89Z" fill="var(--ochre)" />
    </>
  );
}

// Three separate passes of the brush leave a triangle of paper at the centre.
function Ribbon({ ink }) {
  return (
    <g fill={ink} className="play-mark__fold">
      <path d="M21 9Q45 14 76 39L70 33 93 50 79 53C63 40 34 32 21 9Z" />
      <path d="M92 49Q58 79 21 90L31 83 24 85Q38 70 72 53L64 59 82 49 79 54Z" />
      <path d="M23 12Q34 23 32 47L34 41Q36 68 20 87L22 74 18 80Q12 52 19 23L18 36Z" />
      <path d="M30 10Q61 21 81 38 54 20 30 10ZM17 20Q10 48 17 72 13 42 17 20ZM44 85Q71 74 84 57 72 68 44 85Z" opacity=".7" />
      <path d="M24 20Q18 41 23 65 21 43 24 20ZM50 74Q73 58 88 52L71 61 76 59ZM28 15Q49 29 60 32Z" fill="var(--paper-dawn)" opacity=".8" />
      <path d="M38 48C38 40 50 39 51 47 52 55 39 58 38 48Z" fill="var(--pigment-gold)" />
    </g>
  );
}

const frames = { lotus: Lotus, seal: Seal, valley: Valley };
const centre = { lotus: 36, seal: 50, valley: 39, ribbon: 50 };

export function PlayMark({ design, playing }) {
  const id = useId();
  const ink = `url(#${id}-ink)`;
  const Frame = frames[design];
  const white = design === 'seal';
  return (
    <svg className="play-mark" data-design={design} data-playing={playing || undefined} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-ink`} x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="var(--edge)" />
          <stop offset=".42" stopColor="var(--paint)" />
          <stop offset="1" stopColor="var(--shadow-ink)" />
        </linearGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="var(--pigment-apricot)" />
          <stop offset=".46" stopColor="var(--pigment-gold)" stopOpacity=".7" />
          <stop offset="1" stopColor="var(--paper-dawn)" stopOpacity=".35" />
        </linearGradient>
      </defs>
      {Frame && <Frame ink={ink} sun={`url(#${id}-sun)`} />}
      <g className="play-mark__play" opacity={playing ? 0 : 1}>
        {design === 'ribbon' ? <Ribbon ink={ink} /> : (
          <g transform={`translate(50 ${centre[design]})`} fill={white ? 'var(--paper-painted)' : 'var(--symbol)'}>
            <path d="M-10 -18Q-6 -17 2 -12L0 -14Q13 -6 18 0Q11 7 -10 18C-13 10 -13 -9 -10 -18Z" />
            <path d="M-13 -12 -14 7 -15 -2ZM-7 18 6 10 -3 17Z" opacity=".64" />
          </g>
        )}
      </g>
      <g className="play-mark__pause" opacity={playing ? 1 : 0} fill={white ? 'var(--paper-painted)' : 'var(--symbol)'}>
        <g transform={`translate(50 ${centre[design]})`}>
          <path d="M-13 -16Q-9 -19 -5 -16L-5 10 -6 16Q-11 18 -13 16L-14 -7 -12 -1Z" />
          <path d="M5 -15Q8 -19 13 -16L14 9 13 5 12 16Q8 19 5 16L6 -2Z" />
        </g>
      </g>
    </svg>
  );
}
