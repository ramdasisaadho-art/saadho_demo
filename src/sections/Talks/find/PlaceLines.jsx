import { useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import './place-lines.css';

/**
 * One of the five places, unfolded: a line for each of its topics, the name in the serif and its subjects beside it; on
 * a narrow paper under it. The name can be chosen too, for all that is in it: the brush's arrow says so. The lines come one after another as they have room, and go together. What stands under it,
 * and the ground it lies on, are its home's to move (useRoomOpens).
 * places: [{ name, topics: [subject, with its `tags`] }] (inPlaces.js, `byPlace`);  a subject without talks just now is pale
 * open:   the name of the one that is unfolded, or null
 * id, ref: the whole's.  Its home says the colours: --line-name, --line-word, --line-on; and --after, the room under the lines
 */
export function PlaceLines({ places, open, id, className, ref }) {
  // The one before is there until it has gone by light
  const [now, setNow] = useState(open);
  const [was, setWas] = useState(null);
  if (open !== now) {
    setWas(now);
    setNow(open);
  }
  return (
    <div className={cx('place-lines', className)} id={id} ref={ref}>
      {places.filter(({ name }) => name === now || name === was).map(({ name, topics }) => (
        <div key={name} className="place-lines__place" data-away={name !== now || undefined} inert={name !== now} role="group" aria-label={name}>
          {topics.map((topic, i) => (
            <div key={topic.key} className="place-lines__topic" style={{ '--nth': i }}>
              <div className="place-lines__name">
                <One one={topic} role="t-statement-s" goes />
              </div>
              <ul className="place-lines__words">
                {topic.tags.map((tag) => (
                  <li key={tag.key}>
                    <One one={tag} role="t-body-s" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function One({ one: { key, name, count, on, link }, role, goes }) {
  const isPale = count === 0 && !on;
  return (
    <a className={cx('place-lines__one', role, on && 'is-on')} data-subject={key} {...(isPale ? { 'aria-disabled': true } : link)}>
      <span className="place-lines__said">{name}</span>
      {goes && <ArrowIcon className="icon-arrow--sm place-lines__goes" />}
    </a>
  );
}
