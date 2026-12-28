import { link, withChanges } from './address.js';
import { ALL, REAL, SCREENS } from './look.js';
import './choices.css';

/** What each is, drawn: its rectangles, [x, y, width, height]. */
const SIGNS = {
  phone: [[5, 1.5, 6, 13]],
  tablet: [[3, 1.5, 10, 13]],
  laptop: [[2.5, 3, 11, 7.5], [1, 12.5, 14, 0.5]],
  [ALL]: [[1, 6, 3.5, 7], [6, 4, 4, 9], [11.5, 6.5, 3.5, 6.5]],
};
const CHOICES = [[null, 'Close up'], ...Object.entries(SCREENS).map(([room, { name }]) => [room, name]), [ALL, 'All three']];

/** Close up, or on which screen. */
export const ScreenChoice = ({ look, address }) => (
  <nav className="pills no-bar" aria-label="How it is seen">
    {CHOICES.map(([room, name]) => (
      <a key={name} className="pills__one t-meta" {...link(withChanges(address, { room }))} aria-current={(look.room === REAL ? null : look.room) === room || undefined}>
        {SIGNS[room] && (
          <svg className="pills__sign" viewBox="0 0 16 16" aria-hidden="true">
            {SIGNS[room].map(([x, y, width, height]) => <rect key={x} {...{ x, y, width, height }} rx="1.2" />)}
          </svg>
        )}
        {name}
      </a>
    ))}
  </nav>
);
