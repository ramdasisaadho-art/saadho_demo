import { cx } from '#lib/cx.js';
import './swap-words.css';

// TODO(motion, mid): improvement: this is the good way for words to change: the old go first, then the new come. In these places the old ones are gone in one frame, and only the new come by light:
// components/talks/AskedInTalk.jsx ("4 more questions", "Show less": both change at once), sections/Faq/FaqAsk.jsx (the word of its button), sections/Schedule/ScheduleTime.jsx (the times, as
// another batch is chosen), sections/Talks/find/useHintComes.js (what the empty field says, as a subject is chosen). Where there are two known words use this; for words that may be anything
// let it take `is`, as sections/Talks/bar/Turns.jsx does, and make one of the two. Check at a tenth of the speed: no place is empty in the first frame.
/** Words that others take the place of, by light: the place is as wide as the longer ones, so nothing beside them moves.
    centred: the shorter ones stand in the middle of it */
export const SwapWords = ({ words, others, isOther, centred }) => (
  <span className={cx('swap-words', isOther && 'is-other', centred && 'swap-words--centred')}>
    <span>{words}</span>
    <span aria-hidden="true">{others}</span>
  </span>
);
