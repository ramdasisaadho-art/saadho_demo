import { Fragment } from 'react';
import './subject-words.css';

/* TODO(component, low): two components have this name, each with a subject-words.css: this one is words in a line of
   text, sections/Talks/find/SubjectWords.jsx a list of large words in a picture. An import by the wrong path still
   builds. Rename this one, SubjectsInLine for example, with its stylesheet and class. */
/** A talk's subjects as words in a line, each the way to its list: no boxes, the brush under them. tags, base: README.md;
    between, last: what stands between two of them, and before the last */
export const SubjectWords = ({ tags, base, between = '\u00a0· ', last = between }) =>
  tags.map(({ key, name }, i) => (
    <Fragment key={key}>
      {i > 0 && (i === tags.length - 1 ? last : between)}
      <a className="subject-word" href={`${base}/on/${key}`}>{name}</a>
    </Fragment>
  ));
