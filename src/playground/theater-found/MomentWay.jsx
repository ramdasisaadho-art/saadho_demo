import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { SAYS } from './says.js';
import './moment-way.css';

/** At the end of a moment in the open card: the theater's sign, which opens it there. isWhole: it lies over his words too, and they are pressed */
export const MomentWay = ({ at, isWhole, onClick }) => (
  <button type="button" className={cx('moment-way', isWhole && 'moment-way--whole')} aria-label={say(SAYS.from, { time: timeOf(at) })} onClick={onClick}>
    <TheaterIcon />
  </button>
);
