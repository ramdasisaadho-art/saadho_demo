import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';

/** A found talk's title, the words found in it lit; read with why it is here (Why.jsx). found: useFoundTalk's */
export const FoundTitle = ({ found: { talk, in: { title }, id }, role = 't-statement-s', className }) => (
  <h3 className={cx('found-title', role, className)}>
    <a href={`/talks/${talk.id}`} lang={langOf(talk.title)} aria-describedby={`${id}why`}>
      <Marked text={talk.title} marks={title?.marks} />
    </a>
  </h3>
);
