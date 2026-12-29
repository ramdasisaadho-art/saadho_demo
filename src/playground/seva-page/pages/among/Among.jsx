import { AmongClosing } from './AmongClosing.jsx';
import { AmongFirst } from './AmongFirst.jsx';
import { AmongPeople } from './AmongPeople.jsx';
import { AmongRoles } from './AmongRoles.jsx';
import { AmongSadhana } from './AmongSadhana.jsx';
import { AmongWays } from './AmongWays.jsx';
import './among.css';

export const theme = 'dusk';

/**
 * One of many: one photograph fills the window, one steps back from it, and it is one of many; six people, each of whom opens into the scene they
 * are in; and the roles, a wall of cards with photographs among them, out of which the pressed one grows.
 * words, roles, applyTo: ../../README.md
 */
export default function Among({ words, roles, applyTo }) {
  return (
    <main className="among">
      <div className="page-part"><AmongFirst hero={words.hero} why={words.why} /></div>
      <div className="page-part"><AmongPeople {...words.transforms} /></div>
      <div className="page-part among-over"><AmongSadhana {...words.sadhana} /></div>
      <div className="page-part among-over"><AmongWays {...words.ways} /></div>
      <div className="page-part"><AmongRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part among-over"><AmongClosing {...words.closing} /></div>
    </main>
  );
}
