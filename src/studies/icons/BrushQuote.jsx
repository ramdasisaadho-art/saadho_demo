import { bullets } from './questionMarks.js';

/** The two loose brush commas from the Quotes study, cropped to the testimonial's measure. */
export function BrushQuote({ className }) {
  return (
    <svg className={className} viewBox="0 2 32 24" aria-hidden="true" focusable="false">
      <path fill="var(--clay-600)" d={bullets.quotes.ink} />
      <path fill="var(--pigment-gold)" d={bullets.quotes.gold} />
    </svg>
  );
}
