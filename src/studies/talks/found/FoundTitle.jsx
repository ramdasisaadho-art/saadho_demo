import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import './found-title.css';

/**
 * A found talk's title, the word lit where it is in it; the way to its page.
 * why:   the id of what says why it is here (Why), read with it
 * role:  its type
 * plain: only the words, where all of it is pressed for something else
 */
export function FoundTitle({ talk, marks, why, role = 't-statement-s', plain = false, className }) {
  const title = (
    <span className="found-title__words">
      <Marked text={talk.title} marks={marks} />
    </span>
  );
  return (
    <h3 className={cx('found-title', role, className)} lang={langOf(talk.title)}>
      {plain ? title : <a href={`/talks/${talk.id}`} aria-describedby={why && `${why} ${why}-found`}>{title}</a>}
    </h3>
  );
}

/** The small line under it. */
export const FoundMeta = ({ talk, className }) => {
  const { words } = useTalksContext();
  return <p className={cx('found-meta t-meta', className)}>{metaOf(talk, words.list)}</p>;
};
