import { cx } from '#lib/cx.js';
import { withIconDesign } from './iconDesign.jsx';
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
  narrow: [20, 'M2.6 6.5Q4.6 6.2 6.9 6.4M12.2 6.5Q14.8 6.2 17.4 6.5M9.5 4C11 3.9 12.2 5 12.1 6.5 12 8 10.9 9 9.4 8.9 7.9 8.8 6.9 7.7 7 6.3 7.1 5 8.1 4.1 9.5 4ZM2.6 13.6Q5.2 13.3 7.8 13.5M13.1 13.6Q15.3 13.3 17.4 13.6M10.5 11.1C12 11 13.1 12.1 13 13.6 12.9 15.1 11.8 16.1 10.4 16 8.9 15.9 7.8 14.8 7.9 13.4 8 12.1 9.1 11.2 10.5 11.1Z'],
  save: [20, 'M5.6 2.9C8.5 2.5 11.6 2.5 14.5 2.9 14.7 7.5 14.7 12.5 14.4 17.2 12.9 15.9 11.5 14.7 10 13.2 8.6 14.7 7.2 16 5.7 17.3 5.4 12.5 5.4 7.5 5.6 2.9Z'],
  share: [20, 'M10.1 12.3Q9.8 7.5 10 2.8M6.6 6.1Q8.5 4.6 10 2.7 11.6 4.6 13.5 5.9M6.4 9.2C5.4 9.1 4.6 9.2 4 9.4 3.8 12 3.8 14.6 4.1 17.1 8 17.5 12.1 17.4 15.9 17.1 16.2 14.5 16.2 11.9 16 9.4 15.4 9.2 14.6 9.1 13.7 9.2'],
  link: [20, 'M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3'],
  tick: [20, 'M4 10.8Q6.2 12.8 7.9 15.4 11.2 9.2 16.2 4.8'],
  again: [20, 'M16.3 7.4C14.9 4.3 11.8 2.7 8.6 3.4 4.9 4.2 2.6 7.6 3.3 11.2 4 14.9 7.4 17.2 11 16.5 13.8 16 15.9 13.9 16.6 11.2M16.9 3.1Q16.7 5.4 16.5 7.7 14.2 7.5 12.1 7.6'],
  widen: [20, 'M11.6 3.3Q14.2 2.9 16.9 3.2 17.2 5.8 16.8 8.4M16.6 3.5Q14.2 5.7 11.9 8.2M8.4 16.7Q5.8 17.1 3.1 16.8 2.8 14.2 3.2 11.6M3.4 16.5Q5.8 14.3 8.1 11.8'],
};

/** Each stroke of the pen is a path of its own, so that one may move. */
const strokesOf = (path) => path.split(/(?=M)/);

/** The names of all the signs. */
export const PEN_NAMES = Object.keys(PEN);

/* TODO(component, low): three signs of the pen are drawn elsewhere: the × of forms/sheet/UnfoldSheet.jsx is `close`,
   point for point; components/talks/theater/TheaterIcon.jsx is a PenIcon by hand, with this file's class; `link` and `tick`
   stand again in BrandIcon.jsx, where their halves move. Add `theater` here, use PenIcon in the first two, and export the
   paths for BrandIcon: a sign is then changed in one place. */
/** name: one of PEN. Its size is the parent's to set (--pen, 20px without). */
export const PenIcon = withIconDesign(function PenIcon({ name, className }) {
  const [box, path] = PEN[name];
  return (
    <svg className={cx('pen-icon', className)} viewBox={`0 0 ${box} ${box}`} aria-hidden="true" focusable="false">
      {strokesOf(path).map((stroke) => (
        <path key={stroke} d={stroke} />
      ))}
    </svg>
  );
});

/** Play: a sail leaning on the wind, filled. */
export const PlayIcon = withIconDesign(() => (
  <svg className="play-icon" viewBox="0 0 20 24" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M3 2.4C8 4.6 14 8.6 18 12 14 15.6 8 19.6 3.2 21.8 2.2 16 2 8 3 2.4Z" />
  </svg>
), () => 'play');
