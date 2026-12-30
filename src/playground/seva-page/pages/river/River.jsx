import { RolesLines } from '#studies/roles/lines/RolesLines.jsx';
import { rolesSection } from '../../given/rolesSection.js';
import { RiverClosing } from './RiverClosing.jsx';
import { RiverHero } from './RiverHero.jsx';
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
 * list whose lines open where they stand; they are kept where the page itself tries them (src/studies/roles/lines).
 * words, roles: ../../README.md
 */
export default function River({ words, roles }) {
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
        <RolesLines {...rolesSection(words.roles, roles)} />
      </div>
      <div className="page-part">
        <RiverClosing words={words.closing} />
      </div>
    </main>
  );
}
