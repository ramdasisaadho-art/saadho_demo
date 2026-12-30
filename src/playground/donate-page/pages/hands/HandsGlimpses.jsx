import { Photo } from '#components/Photo.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { GLIMPSES } from './photos.js';
import './hands-glimpses.css';

/** A few moments more, side by side for a finger. They have no words: each says in its alt what it is. */
export function HandsGlimpses({ label }) {
  return (
    <ul className="hands-glimpses no-bar" role="list" aria-label={label} tabIndex={0}>
      {GLIMPSES.map((photo) => (
        <li key={photo.name} className="hands-glimpses__one" data-name={photo.name} ref={arrives}><Photo photo={photo} sizes="(min-width: 861px) 40vw, 80vw" /></li>
      ))}
    </ul>
  );
}
