import { link, withChanges } from './address.js';
import { ALL, FULL, REAL, SCREENS } from './look.js';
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

/** To a whole page as it is read, over the whole window (FullPage.jsx). */
export const FullPageWay = ({ address }) => (
  <a className="full-way t-meta" data-to-full="" {...link(withChanges(address, { room: FULL, way: null, over: null, fill: null }))}>
    <svg className="full-way__sign" viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5l-4.5 4.5M6.5 13.5h-4v-4M2.5 13.5l4.5-4.5" /></svg>
    Full page
  </a>
);
