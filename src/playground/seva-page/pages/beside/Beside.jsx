import { useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { useMediaQuery } from '#lib/hooks.js';
import { CONTEXT } from '../../../tools/shared/words.js';
import { BesideClosing } from './BesideClosing.jsx';
import { BesideFilm } from './BesideFilm.jsx';
import { BesideHero } from './BesideHero.jsx';
import { BesidePane } from './BesidePane.jsx';
import { BesideRoles } from './BesideRoles.jsx';
import { BesideSadhana } from './BesideSadhana.jsx';
import { BesideTransforms } from './BesideTransforms.jsx';
import { BesideWays } from './BesideWays.jsx';
import { BesideWhy } from './BesideWhy.jsx';
import { useHere } from './useHere.js';
import { useMoments } from './useMoments.js';
import { usePaneTurns } from './usePaneTurns.js';
import './beside.css';

export const theme = 'dusk';

/** From here on there is a pane beside the words; the sheets of this folder have the same. */
const HAS_PANE = '(min-width: 821px)';

/**
 * Beside you: at the left one photograph stays, as high as the window, and turns by its light into the next as one reads on at the right
 * (BesidePane.jsx). For the six points it is the video, and a press on a point plays it from there. The open roles stand by where one is,
 * each place with its photograph. With no room for a pane each part has its own picture, which stays while its words come up over it
 * (BesidePart.jsx), and the video comes along with the points.
 * words, roles, applyTo: ../../README.md
 */
export default function Beside(props) {
  return (
    <TalksContext.Provider value={CONTEXT}>
      <Page {...props} />
    </TalksContext.Provider>
  );
}

function Page({ words, roles, applyTo }) {
  const parts = useRef(null);
  const pane = useRef(null);
  const hasPane = useMediaQuery(HAS_PANE);
  const { here, lead } = useHere(parts);
  const { stack, at } = usePaneTurns(pane, here);
  const moments = useMoments(words.transforms.items);
  const film = <BesideFilm moments={moments} words={words.transforms} isSeen={!hasPane || at === 'film'} />;

  return (
    <main className="seva-beside">
      <div className="seva-beside__two">
        <BesidePane ref={pane} stack={stack} here={here} film={hasPane && film} />
        <div className="seva-beside__parts" ref={parts}>
          <div className="page-part">
            <BesideHero words={words.hero} />
          </div>
          <div className="page-part">
            <BesideWhy words={words.why} />
          </div>
          <div className="page-part">
            {/* A point may be pressed before the pane has come to the video */}
            <BesideTransforms words={words.transforms} moments={moments} film={!hasPane && film} onPlay={() => lead('film')} />
          </div>
          <div className="page-part">
            <BesideSadhana words={words.sadhana} />
          </div>
          <div className="page-part">
            <BesideWays words={words.ways} />
          </div>
          <div className="page-part">
            <BesideRoles words={words.roles} roles={roles} applyTo={applyTo} />
          </div>
        </div>
      </div>
      <div className="page-part">
        <BesideClosing words={words.closing} />
      </div>
    </main>
  );
}
