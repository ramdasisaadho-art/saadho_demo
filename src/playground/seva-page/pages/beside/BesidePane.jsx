import { useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { PHOTOS } from './photo.js';
import './beside-pane.css';

/** The layers of the pane, in the page's order. */
const LAYERS = ['hero', 'why', 'film', 'sadhana', 'ways', 'ashram', 'city', 'home'];

/**
 * What stays beside the words: a photograph for each part of the page, one over the other, and for the six points the video.
 * stack: which of them are in sight (usePaneTurns);  here: the part one is at, whose neighbours are fetched before one comes to them
 * film: the video, if it stands here
 */
export function BesidePane({ ref, stack, here, film }) {
  const [last, setLast] = useState(0);
  const now = LAYERS.indexOf(here);
  // (what was fetched once stays)
  const [fetched, setFetched] = useState(() => new Set([0, 1]));
  if (last !== now) {
    setLast(now);
    setFetched(new Set([...fetched, now - 1, now, now + 1]));
  }
  return (
    <div className="seva-beside-pane">
      <div className="seva-beside-pane__stays" ref={ref}>
        {LAYERS.map((name, i) => {
          const nth = stack.findIndex((one) => one.name === name);
          const photo = PHOTOS[name];
          return (
            <div
              key={name}
              className="seva-beside-pane__layer"
              data-layer={name}
              data-light={nth < 0 ? undefined : stack[nth].isOn ? 'on' : 'goes'}
              style={{ zIndex: nth < 0 ? undefined : nth }}
            >
              {photo ? fetched.has(i) && <Photo photo={photo} sizes="44vw" style={{ objectPosition: photo.beside }} /> : film}
            </div>
          );
        })}
      </div>
    </div>
  );
}
