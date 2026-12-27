import { Fragment } from 'react';
import './subject-words.css';

/** A talk's subjects as words in a line, each the way to its list: no boxes, the brush under them. tags, base: README.md of
    components/talks/about;  between, last: what stands between two of them, and before the last */
export const SubjectWords = ({ tags, base, between = ' · ', last = between }) =>
  tags.map(({ key, name }, i) => (
    <Fragment key={key}>
      {i > 0 && (i === tags.length - 1 ? last : between)}
      <a className="subject-word" href={`${base}/on/${key}`}>{name}</a>
    </Fragment>
  ));
