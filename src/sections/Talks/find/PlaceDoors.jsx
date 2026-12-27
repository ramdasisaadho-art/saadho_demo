import { useId, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { arrowsAlong } from './arrowsAlong.js';
import { PlaceTopics } from './PlaceTopics.jsx';
import { useOpenPlace } from './useOpenPlace.js';
import './place-doors.css';

const DOOR = '.place-doors__door';

/**
 * The five places, one under another, each a door: its name, and beside it in a few words what is in it. One is open at
 * a time: the few words give way to its topics and their subjects (PlaceTopics), which stand where those stood, as in a
 * book's index. The sign that it opens comes with the hand; a finger has it always.
 * places:  [{ name, hint, topics }] (inPlaces.js, `byPlace`);  open: the name of the open one, or null
 * show(name): the press on one;  label: what they are, read aloud;  all: PlaceTopics.jsx
 * follows: a ref to what stands under them, which goes down for what unfolds (useUnfolds)
 * Its home says the colours, --door-name, --door-hint, --door-on and those of the topics; the pace, --opens; and --after,
 * the room under what unfolds. Each place has its number, --nth, for a home where they come one after another
 */
export function PlaceDoors({ places, open, show, label, all, follows, className, ref }) {
  const own = useRef(null);
  const whole = ref ?? own;
  const id = useId();
  const topicsOf = useOpenPlace(whole, { places, open, follows });
  return (
    <div className={cx('place-doors', className)} data-opened={open ? '' : undefined} ref={whole}>
      <ul className="place-doors__all" aria-label={label} onKeyDown={(e) => e.target.matches(DOOR) && arrowsAlong(e, DOOR)}>
        {places.map((place, i) => {
          const { name, hint } = place;
          const isOpen = name === open;
          const topics = topicsOf(place);
          return (
            <li key={name} className="place-doors__one" style={{ '--nth': i }} data-glides data-open={isOpen || undefined}>
              <button type="button" className="place-doors__door" aria-expanded={isOpen} aria-controls={`${id}-${i}`} data-first={!i || undefined} onClick={() => show(name)}>
                <span className="place-doors__name t-body" data-said>
                  <span className="place-doors__said">
                    {name}
                    <BrushLine />
                  </span>
                </span>
                <span className="place-doors__hint t-meta">{hint}</span>
                <PenIcon name="down" />
              </button>
              <div className="place-doors__room place-topics__room" id={`${id}-${i}`} data-unfolds>
                {topics && <PlaceTopics {...topics} all={all} />}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
