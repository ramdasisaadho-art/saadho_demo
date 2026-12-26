import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './faces.css';

/** The link's sign and word, and copied, a tick and its own: one place, each in the middle of it or at its start. */
export const Faces = ({ words, isCopied, className, wordClass }) => (
  <span className={cx('doors-faces', isCopied && 'is-copied', className)}>
    <Face sign="link" word={words.copy} {...{ wordClass }} />
    <Face sign="tick" word={words.copied} isAside {...{ wordClass }} />
  </span>
);

const Face = ({ sign, word, isAside, wordClass }) => (
  <span className="doors-faces__face" aria-hidden={isAside}>
    <span className="doors-faces__sign"><PenIcon name={sign} /></span>
    <span className={wordClass}>{word}</span>
  </span>
);
