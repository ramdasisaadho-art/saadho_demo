import { createRef, useMemo, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { useNear } from '#lib/hooks.js';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { photoOf } from '../../given/section.js';
import { useLampLight } from './useLampLight.js';
import './night.css';

const WALK = photoOf('seva-walk-by-night');

/**
 * The page's evening. Its paper darkens into the blue hour, where the words can be read already, dim, and five people come along the river in the
 * half-dark. Then the lamp on their path is lit: its light goes out from the lamp over the ground, over them and over the words, once
 * (useLampLight.js), and from then on only the lamp breathes. At their feet the lit path runs out into the sand of the next part.
 *
 * The dark is what moves: a round hole in it, over the lamp, that grows. It is drawn twice, deep under the words and lighter over them.
 */
export default function Night({ two, last }) {
  const part = useRef(null);
  const seen = useMemo(() => ({ people: createRef(), last: createRef(), two: createRef() }), []);
  const light = useLampLight(seen);
  const isNear = useNear(part, light !== 'waits');
  return (
    <div ref={part} className="night" data-light={light} data-near={isNear || undefined}>
      <span className="night__hours" data-nav="dark" aria-hidden="true" />
      <div className="night__walk">
        <Photo photo={WALK} sizes="(width < 760px) 116vw, 60vw" className="night__photo" />
        <span ref={seen.people} className="night__people" />
      </div>
      <Lamplight lit={light !== 'waits'} blend="add" />
      <Dark />
      <div className="night__words container">
        <p ref={seen.two} className="night__two t-statement-m">
          {two}
        </p>
        <p ref={seen.last} className="night__last t-display">
          {last}
        </p>
      </div>
      <Dark isOver />
      <span className="night__dusk" aria-hidden="true" />
      <span className="night__sand" aria-hidden="true" />
    </div>
  );
}

/** The dark round the lamp. isOver: the lighter one, which lies over the words too. */
const Dark = ({ isOver }) => <span className={isOver ? 'night__dark night__dark--over' : 'night__dark'} aria-hidden="true" />;
