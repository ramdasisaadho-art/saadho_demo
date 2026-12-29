import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { GRAIN } from './photos.js';
import './open-grain.css';

/** The little extra grain: hands at the meal, and beside it what the document says of it between its first sentence and its last, which are Annadanam's own on the first screen. */
export function OpenGrain({ text }) {
  const said = text.split(/(?<=\.) /).slice(1, -1).join(' ');
  return (
    <div className="container">
      <div className="dana-open-grain" ref={arrives} style={{ '--at': GRAIN.at, '--at-wide': GRAIN.wide }}>
        <div className="dana-open-grain__photo"><Photo photo={{ ...GRAIN, position: 'var(--here)' }} sizes="(min-width: 861px) 280px, 40vw" /></div>
        <p className="dana-open-grain__text t-statement-s">{said}</p>
      </div>
    </div>
  );
}
