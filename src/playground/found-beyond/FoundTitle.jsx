import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import './found-title.css';

/** A found talk's title, the word lit where it is in it; the way to its page. role: its type;  why: the id of what says why it is here */
export function FoundTitle({ talk, marks, role = 't-statement-s', why, className }) {
  return (
    <h2 className={cx('found-title', role, className)}>
      <a href={`/talks/${talk.id}`} lang={langOf(talk.title)} aria-describedby={why}>
        <Marked text={talk.title} marks={marks} />
      </a>
    </h2>
  );
}

/** The small line under it. */
export const FoundMeta = ({ talk, className, children }) => {
  const { words } = useTalksContext();
  return (
    <p className={cx('found-meta t-meta', className)}>
      {metaOf(talk, words.list)}
      {children}
    </p>
  );
};
