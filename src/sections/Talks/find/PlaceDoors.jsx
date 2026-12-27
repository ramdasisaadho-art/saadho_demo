import { useId, useRef } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { arrowsAlong } from './arrowsAlong.js';
import { PlaceLines } from './PlaceLines.jsx';
import { useGlides } from './useGlides.js';
import './place-doors.css';

const DOOR = '.place-doors__door';

/**
 * The five places, each a door: its name with a small sign that turns as it opens, and under it in a few words what is in
 * it. One is open at a time, and its lines (PlaceLines) unfold: under the row, where all five have room beside each
 * other; else they stand one under another, and it unfolds in its place.
 * places:  [{ name, hint, topics }] (inPlaces.js, `byPlace`);  open: the name of the open one, or null
 * show(name): the press on one;  label: what they are, read aloud
 * follows: a ref to what stands under them, which goes down for the lines (useGlides)
 * Its home says the colours, --door-name, --door-hint, --door-on and those of the lines; the pace, --opens; and --after,
 * the room under the lines. Each place has its number, --nth, for a home where they come one after another
 */
export function PlaceDoors({ places, open, show, label, follows, className, ref }) {
  const own = useRef(null);
  const whole = ref ?? own;
  const id = useId();
  const look = useGlides(whole, { follows, told: open });
  const press = (name) => {
    look();
    show(name);
  };
  return (
    <div className={cx('place-doors', className)} ref={whole}>
      <ul className="place-doors__all" aria-label={label} style={{ '--places': places.length }} onKeyDown={(e) => e.target.matches(DOOR) && arrowsAlong(e, DOOR)}>
        {places.map((place, i) => {
          const { name, hint } = place;
          const isOpen = name === open;
          return (
            <li key={name} className="place-doors__one" style={{ '--nth': i }} data-glides data-open={isOpen || undefined}>
              <button type="button" className="place-doors__door" aria-expanded={isOpen} aria-controls={`${id}-${i}`} data-first={!i || undefined} onClick={() => press(name)}>
                <span className="place-doors__name t-body">
                  <span className="place-doors__said">
                    {name}
                    <BrushLine />
                  </span>
                </span>
                <PenIcon name="down" />
                <span className="place-doors__hint t-meta">{hint}</span>
              </button>
              <div className="place-doors__lines" id={`${id}-${i}`} data-unfolds>
                <PlaceLines places={[place]} open={isOpen ? name : null} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
