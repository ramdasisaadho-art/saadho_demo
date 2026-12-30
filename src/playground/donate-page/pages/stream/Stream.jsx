import { useRef, useState } from 'react';
import { useReducedMotion } from '#lib/hooks.js';
import { StreamDana } from './StreamDana.jsx';
import { StreamFirst } from './StreamFirst.jsx';
import { StreamSays } from './StreamSays.jsx';
import { GIVER } from './pictures.js';
import { useFlows } from './useFlows.js';
import './stream.css';

export const theme = 'dusk';

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives", as one movement. A hand pours an offering, and the photograph
 * itself is what is poured: as one scrolls it runs together to a stream and fills the picture of the one who gives.
 * One sheet lies over both parts of the page, with the first screen and the giver's picture on it; its outline is all that changes (outline.js).
 * words: README.md
 */
export default function Stream({ words: { hero, dana, bar } }) {
  const [asked, setAsked] = useState(null);
  // (Winter Seva may have gone since)
  const chosen = hero.slides.some(({ key }) => key === asked) ? asked : null;
  const still = useReducedMotion();
  const sheet = useRef(null);
  const slot = useRef(null);
  useFlows({ sheet, slot, on: !still });
  return (
    <main className="stream">
      <div className="stream__flow">
        <div className="stream__sheet" ref={sheet}>
          <StreamFirst hero={hero} give={bar.button} chosen={chosen} onChoose={(key) => setAsked(key === chosen ? null : key)} />
          {/* The same picture as in its place in the section, for as long as the stream may flow into it */}
          <img className="stream__giver" data-giver src={GIVER.src} alt={GIVER.alt} width={GIVER.width} height={GIVER.height} />
        </div>
        <StreamDana heading={dana.heading} items={dana.items} giver={GIVER} slot={slot} />
      </div>
      <StreamSays dana={dana} />
    </main>
  );
}
