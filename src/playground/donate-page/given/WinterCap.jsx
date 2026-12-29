import './winter-drawings.css';

/*
  Woollen cap, drawn in the hand of the site's emblems: the brush in the colour of the text (`currentColor`) with a little gold (`--ochre`).
  There is no photograph of either that may be used; once there is, it takes the same frame. A DRAFT, for the owner to look at.
  Decoration: no alt text. A parent gives the size (className, width) and the colour; both drawings are one square, 96 to 96.
*/

export function WinterCap({ className }) {
  return (
    <svg className={`winter-drawing ${className ?? ''}`} viewBox="0 0 96 96" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M21.5 62C19.6 36 31 17.4 48.4 17.2 65.6 17 76.6 36.4 74.4 61.6" stroke="currentColor" strokeWidth="3" />
      <path d="M17.4 62.6C36 67.6 60 67.4 78.6 62.2" stroke="currentColor" strokeWidth="2.8" />
      <path d="M17.8 76.4C36.4 81.6 60.4 81.2 78.4 75.8" stroke="currentColor" strokeWidth="2.8" />
      <path d="M17.4 62.6C16.2 67 16.4 72 17.8 76.4M78.6 62.2C80 66.6 79.8 71.4 78.4 75.8" stroke="currentColor" strokeWidth="2.4" />
      <path d="M26 66.0l-0.45 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M34 66.7l-0.30 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M42 67.4l-0.15 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M50 68.1l0.00 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M58 67.4l0.15 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M66 66.7l0.30 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M72 66.0l0.45 10" stroke="currentColor" strokeWidth="1.5" opacity="0.75" />
      <path d="M48.2 18C47.4 33 47.6 48 48 64" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
      <path d="M36.6 22.6C32.4 35 31.6 48 32.6 63.4M60 22.6C64.2 35 65 48 63.6 63.4" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
      <path d="M27.4 50C41 54.4 55.6 54.2 69.4 49.8" stroke="var(--ochre)" strokeWidth="2.6" />
      <path d="M29.8 41.6C42 45.4 54.6 45.2 66.8 41.4" stroke="var(--ochre)" strokeWidth="1.6" opacity="0.8" />
    </svg>
  );
}
