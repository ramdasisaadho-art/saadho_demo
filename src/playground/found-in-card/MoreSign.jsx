import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './more-sign.css';

/**
 * That there is more, and the way to it: "2 more places"; where nothing more was found, "Details". Opened, the
 * same button closes.
 * found: useFoundTalk's
 */
export function MoreSign({ found: { talk, more, isOpen, button }, className }) {
  const { words } = useTalksContext();
  const { more: many, moreOne } = words.found.why;
  const rest = more > 1 ? say(many, { n: more }) : more ? moreOne : words.card.details;
  return (
    <button type="button" className={cx('more-sign', 't-meta', isOpen && 'is-open', className)} {...button}>
      <span className="more-sign__words" aria-hidden="true">
        <span className="more-sign__rest">{rest}</span>
        <span className="more-sign__close">{words.subjects.close}</span>
      </span>
      <PenIcon name="down" />
      <span className="visually-hidden">
        {isOpen ? words.subjects.close : rest}: {talk.title}
      </span>
    </button>
  );
}
