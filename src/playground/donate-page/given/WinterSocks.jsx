import './winter-drawings.css';

/*
  Woollen socks, drawn in the hand of the site's emblems: the brush in the colour of the text (`currentColor`) with a little gold (`--ochre`).
  There is no photograph of either that may be used; once there is, it takes the same frame. A DRAFT, for the owner to look at.
  Decoration: no alt text. A parent gives the size (className, width) and the colour; both drawings are one square, 96 to 96.
*/

export function WinterSocks({ className }) {
  return (
    <svg className={`winter-drawing ${className ?? ''}`} viewBox="0 0 96 96" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M53 13.4C53.4 27 53.2 38 52.6 47.4M73.4 13.2C73.8 30 73.6 44 72.6 54.4 71.8 62 66 67.4 59.4 72.6 54.6 76.4 50 79 46.4 79.6" stroke="currentColor" strokeWidth="2.4" opacity="0.55" />
      <path d="M52.4 13.4C59 15.4 67 15.4 74 13.2" stroke="currentColor" strokeWidth="2" opacity="0.55" />
      <path d="M29.4 14.6C29.8 28 29.8 39.6 29 49.4 28.6 54.4 25.4 57.6 20.8 61.4 14.6 66.4 11.4 71.6 13.6 76.6 15.8 81.4 23.6 81.4 31.4 77.4 40.6 72.6 48.6 66 49.8 55.6 51 44 50.8 29 50.4 14.4" stroke="currentColor" strokeWidth="3" />
      <path d="M28.6 14.6C35.6 17 44 16.8 51.2 14.2" stroke="currentColor" strokeWidth="2.8" />
      <path d="M29.6 24.6C36.4 26.8 43.8 26.6 50.6 24.2" stroke="currentColor" strokeWidth="2.4" />
      <path d="M34 17.6l0.2 7" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
      <path d="M39 17.6l0.2 7" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
      <path d="M44 17.6l0.2 7" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
      <path d="M49.4 53C43.6 52.8 38.8 57.6 39.4 64.6" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
      <path d="M29.8 34.6C36.4 36.8 43.8 36.6 50.4 34.2" stroke="var(--ochre)" strokeWidth="2.6" />
      <path d="M20.6 62.6C25.6 65.6 28.2 71.4 27.2 78.6" stroke="var(--ochre)" strokeWidth="2.2" />
    </svg>
  );
}
