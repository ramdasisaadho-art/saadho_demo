import { RiverClosing } from './RiverClosing.jsx';
import { RiverHero } from './RiverHero.jsx';
import { RiverRoles } from './RiverRoles.jsx';
import { RiverRun } from './RiverRun.jsx';
import { RiverSadhana } from './RiverSadhana.jsx';
import { RiverTransforms } from './RiverTransforms.jsx';
import { RiverWays } from './RiverWays.jsx';
import { RiverWhy } from './RiverWhy.jsx';
import './river.css';

export const theme = 'dusk';

/**
 * The river: the whole page is one sheet of paper, and three watercolours on it are one river. It rises behind the page's name, runs down
 * beside the first two sections and comes to the sea where seva becomes sadhana (RiverWash.jsx paints them). The open roles are a quiet
 * list whose lines open where they stand (RiverRole.jsx).
 * words, roles, applyTo: ../../README.md
 */
export default function River({ words, roles, applyTo }) {
  return (
    <main className="seva-river">
      <div className="page-part">
        <RiverHero words={words.hero} />
      </div>
      <RiverRun>
        <div className="page-part">
          <RiverWhy words={words.why} />
        </div>
        <div className="page-part">
          <RiverTransforms words={words.transforms} />
        </div>
      </RiverRun>
      <div className="page-part">
        <RiverSadhana words={words.sadhana} />
      </div>
      <div className="page-part">
        <RiverWays words={words.ways} />
      </div>
      <div className="page-part">
        <RiverRoles words={words.roles} roles={roles} applyTo={applyTo} />
      </div>
      <div className="page-part">
        <RiverClosing words={words.closing} />
      </div>
    </main>
  );
}
