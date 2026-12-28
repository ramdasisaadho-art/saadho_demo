import { cx } from '#lib/cx.js';

// Leave the two centres open for the bow and the rising ink of Avatar.
const face = 'M14 6C19 6 19 13 14 13C9 13 9 6 14 6Z';
const chest = 'M5 24Q14 12 23 24Z';

export function BrushProfile({ className }) {
  return (
    <svg viewBox="0 0 28 28" className={cx('icon-you', className)} aria-hidden="true" focusable="false">
      <g className="i-head">
        <path className="i-fill" d={face} />
        <path className="i-soak" d={face} />
        <path fillRule="evenodd" d={`M14 2C5 2 5 16 14 16C22 16 24 3 15 2L17 3Z${face}`} />
        <path fill="var(--pigment-gold)" d="M8 8Q8 3 15 3Q10 4 8 8Z" />
      </g>
      <g className="i-body">
        <path className="i-fill" d={chest} />
        <path className="i-soak" d={chest} />
        <path d="M1 25C3 14 23 13 27 25L25 24L26 26Q15 15 3 26L4 24Z" />
        <path fill="var(--pigment-gold)" d="M6 23Q12 17 20 21Q13 19 6 23ZM21 20L26 24L24 21Z" />
      </g>
    </svg>
  );
}
