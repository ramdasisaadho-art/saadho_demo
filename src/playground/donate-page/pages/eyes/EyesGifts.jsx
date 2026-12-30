import { useRef } from 'react';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { useArrivals } from '#lib/hooks.js';
import { DANA } from './EyesWithin.jsx';
import '#sections/parts/section-item.css';
import './eyes-gifts.css';

/** What giving does inside the giver, four in a row, still in the dark. Each comes by its light as one reaches it. */
export function EyesGifts({ items }) {
  const all = useRef([]);
  const { reached, from, mark } = useArrivals(all);
  return (
    <div className="container">
      <ul className="eyes-gifts" aria-labelledby={headingId(DANA)}>
        {items.map(({ title, hindi, text }, i) => (
          <li key={title} ref={(el) => { all.current[i] = el; }} className="eyes-gift" data-lit={i < reached || undefined} data-arrived={mark(i)} style={{ '--i': Math.max(0, i - from) }}>
            <p className="eyes-gift__hindi t-hindi" lang="hi">{hindi}</p>
            <h3 className="section-item__name t-heading">{title}</h3>
            <p className="section-item__words t-body">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
