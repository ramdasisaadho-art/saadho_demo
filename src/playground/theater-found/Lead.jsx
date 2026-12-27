import { Ornament } from '#components/icons/Ornament.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { cx } from '#lib/cx.js';
import { leadOf } from '#sections/Talks/found/FoundLine.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import './lead.css';

/** The small line over what is quoted, as something to press can stand in it. children: what says what the words are;  way: at its end */
export const Lead = ({ children, way, className }) => (
  <span className={cx('way-lead', className)}>
    <span className="way-lead__says">{children}</span>
    {way}
  </span>
);

/** What the page says there now; of a talk whose title alone has the word, that this is what it is about. */
export function LeadWords({ tells }) {
  const { words } = useTalksContext();
  return (
    <>
      {tells.kind === 'question' && <Ornament name="flame" className="way-lead__flame" />}
      {leadOf(tells, words) ?? words.found.card.described}
    </>
  );
}

/** "Theater", with its sign, in words alone. */
export function TheaterWord({ label, ...button }) {
  const { theater } = useTalksContext().words;
  return (
    <WordButton {...button} className="way-lead__theater" icon={<TheaterIcon />} aria-label={label}>
      {theater.name}
    </WordButton>
  );
}
