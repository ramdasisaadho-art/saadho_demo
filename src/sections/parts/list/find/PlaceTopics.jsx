import { useId } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './place-topics.css';

/**
 * What is in one of the five places: a line to each of its topics, and the topic's subjects beside it. A topic can be
 * chosen too, for all that is in it: an arrow comes after it, for the hand in its line and the keyboard. The one that is chosen has the brush's line.
 * Where there is little room (steps) the topics stand alone, and a press on one unfolds its subjects under it; the word
 * `all` before them leads to all that is in it.
 * One with no subjects of its own is chosen at once.
 * It stands in what unfolds, a `.place-topics__room` (useUnfolds); what it is given beside `all`: useOpenPlace.js
 *   name, topics    the place's name; [{ key, name, count, on, link, tags: [the same] }], pale without talks just now
 *   isAway          it is folding;  shown, press(key): with steps, the topic that is unfolded, and the press on one
 * Its home says the colours, --line-name, --line-word, --line-on; and --after, the room under it
 */
export function PlaceTopics({ name, topics, all, isAway, steps, shown, press }) {
  return (
    <div className="place-topics" role="group" aria-label={name} data-away={isAway || undefined} data-steps={steps || undefined} inert={isAway}>
      {topics.map((topic, i) => (
        <Topic key={topic.key} {...{ topic, all }} nth={i} step={steps && topic.tags.length > 0 && { isShown: topic.key === shown, press: () => press(topic.key) }} />
      ))}
    </div>
  );
}

function Topic({ topic, all, nth, step }) {
  const id = useId();
  const isShown = !step || step.isShown;
  const opens = step && {
    'aria-controls': id,
    'aria-expanded': isShown,
    onClick: (e) => {
      e.preventDefault();
      step.press();
    },
  };
  return (
    <div className="place-topics__topic" data-glides={step ? '' : undefined} data-open={(step && isShown) || undefined} style={{ '--nth': nth }}>
      <One one={topic} className="place-topics__name" data-said data-comes={0} after={step ? <PenIcon name="down" /> : null} goes={!step} {...opens} />
      <div className="place-topics__in" id={id} data-unfolds={step ? '' : undefined}>
        <ul className="place-topics__words" data-away={!isShown || undefined} inert={!isShown}>
          {step && (
            <li data-comes={0}>
              <One one={{ ...topic, name: all }} after={<span className="visually-hidden">: {topic.name}</span>} />
            </li>
          )}
          {topic.tags.map((tag, i) => (
            <li key={tag.key} data-comes={i + 1}>
              <One one={tag} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A topic or a subject. The word is its first, to be taken along to where it is said next (carryWord.js). */
function One({ one: { key, name, count, on, link }, goes, after, className, ...rest }) {
  const isPale = count === 0 && !on;
  return (
    <a className={cx('place-topics__one t-body-s', className, on && 'is-on')} data-subject={key} {...(isPale ? { 'aria-disabled': true } : link)} {...rest}>
      <span className="place-topics__word">
        {name}
        <BrushLine />
        {goes && <ArrowIcon className="icon-arrow--sm place-topics__goes" />}
      </span>
      {after}
    </a>
  );
}
