import { cx } from '#lib/cx.js';
import './pen-icon.css';

/* Small signs drawn with one line of a pen, for tools the logo's brush has no drawing for: each a
   path in its own box. In the colour around them. Decorative: the words beside them, or the
   button's own name, say it. */
const PEN = {
  search: [20, 'M13.8 13.6Q16 15.5 17.8 17.9M8.7 2.6C12.3 2.4 15 5.2 14.9 8.7 14.8 12.2 12 14.8 8.6 14.7 5.2 14.6 2.6 12 2.7 8.5 2.8 5.2 5.3 2.8 8.7 2.6Z'],
  close: [18, 'M2.6 3.2Q8.2 7.6 15.2 15M15.4 3Q9.4 8.4 2.8 15.2'],
  down: [18, 'M2.8 6.2Q6 9.2 9 12.2 12 9 15.4 5.9'],
  pause: [20, 'M7 4.2Q6.7 10 7.1 15.9M13 4.1Q13.3 10 12.9 15.8'],
  lines: [20, 'M3.2 5.2Q9.5 4.3 16.6 5M3.4 10.1Q9 9.3 16.4 10M3.3 15Q7 14.4 11.4 14.9'],
  save: [20, 'M5.6 2.9C8.5 2.5 11.6 2.5 14.5 2.9 14.7 7.5 14.7 12.5 14.4 17.2 12.9 15.9 11.5 14.7 10 13.2 8.6 14.7 7.2 16 5.7 17.3 5.4 12.5 5.4 7.5 5.6 2.9Z'],
  share: [20, 'M10.1 12.3Q9.8 7.5 10 2.8M6.6 6.1Q8.5 4.6 10 2.7 11.6 4.6 13.5 5.9M6.4 9.2C5.4 9.1 4.6 9.2 4 9.4 3.8 12 3.8 14.6 4.1 17.1 8 17.5 12.1 17.4 15.9 17.1 16.2 14.5 16.2 11.9 16 9.4 15.4 9.2 14.6 9.1 13.7 9.2'],
  link: [20, 'M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3'],
  tick: [20, 'M4 10.8Q6.2 12.8 7.9 15.4 11.2 9.2 16.2 4.8'],
  // Where a talk is shared to, as one hand writes them all
  whatsapp: [20, 'M2.8 17.2Q3.5 15.2 3.9 13.5C1.6 9.4 3.4 4.6 7.6 3 12 1.4 16.6 4 17.3 8.6 18 13.6 13.6 17.4 9 16.6 8.1 16.4 7.3 16.1 6.6 15.8Q4.8 16.4 2.8 17.2ZM7.5 6.9C7.2 9.8 9.8 12.6 12.9 12.6M7.5 6.9L8.3 8.5M12.9 12.6L11.5 11.5'],
  facebook: [20, 'M11 3C8.2 2.4 6.5 3.8 6.4 6.6 6.3 10.2 6.4 13.7 6.2 17.4M2.9 9.4Q6.6 9 10.4 9.2'],
  x: [20, 'M3.2 3.3Q5 3.1 6.7 3.3 11.7 9.8 16.8 16.6 15 16.9 13.3 16.7 8.2 10 3.2 3.3ZM16.2 3.2Q13.8 5.8 11.3 8.6M8.7 11.4Q6.2 14.1 3.7 16.8'],
  telegram: [20, 'M2.5 9.6Q10 6.2 17.6 3.4 16.8 9.9 15.2 16.4 12.6 14.5 10 12.8 8.8 14.3 7.4 15.5 7.1 13.3 6.7 11.3 10.4 8.9 13.9 6.4M6.7 11.3Q4.6 10.6 2.5 9.6'],
  email: [20, 'M2.7 4.7Q10 4.2 17.3 4.6 17.7 10 17.3 15.3 10 15.8 2.8 15.4 2.4 10 2.7 4.7ZM3 5.2Q6.4 8.4 10 11 13.7 8.3 17 5.1'],
  widen: [20, 'M11.6 3.3Q14.2 2.9 16.9 3.2 17.2 5.8 16.8 8.4M16.6 3.5Q14.2 5.7 11.9 8.2M8.4 16.7Q5.8 17.1 3.1 16.8 2.8 14.2 3.2 11.6M3.4 16.5Q5.8 14.3 8.1 11.8'],
};

/** The names of all the signs. */
export const PEN_NAMES = Object.keys(PEN);

/** name: one of PEN. Its size is the parent's to set (--pen, 20px without). */
export function PenIcon({ name, className }) {
  const [box, path] = PEN[name];
  return (
    <svg className={cx('pen-icon', className)} viewBox={`0 0 ${box} ${box}`} aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}

/** Play: a sail leaning on the wind, filled. */
export const PlayIcon = () => (
  <svg className="play-icon" viewBox="0 0 20 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M3 2.4C8 4.6 14 8.6 18 12 14 15.6 8 19.6 3.2 21.8 2.2 16 2 8 3 2.4Z" />
  </svg>
);
