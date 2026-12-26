import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './more-sign.css';

/** That there is more, in words: "2 more places"; where nothing more was found, "Details". */
export function useMoreSaid() {
  const { words } = useTalksContext();
  const { more: many, one } = words.found.opened;
  return (more) => (more > 1 ? say(many, { n: more }) : more ? one : words.card.details);
}

/**
 * …and the way to it. Opened, the same button closes.
 * more: useFinds';  icon: which way it opens. The rest are the button's
 */
export function MoreSign({ more, talk, isOpen = false, icon = 'down', className, ...button }) {
  const { words } = useTalksContext();
  const rest = useMoreSaid()(more);
  return (
    <button type="button" className={cx('more-sign', 't-meta', isOpen && 'is-open', className)} {...button}>
      <span className="more-sign__words" aria-hidden="true">
        <span className="more-sign__rest">{rest}</span>
        <span className="more-sign__close">{words.subjects.close}</span>
      </span>
      <PenIcon name={icon} />
      <span className="visually-hidden">
        {isOpen ? words.subjects.close : rest}: {talk.title}
      </span>
    </button>
  );
}
