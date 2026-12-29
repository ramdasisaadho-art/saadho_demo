import '#sections/parts/section.css';
import { PassingClosing } from './PassingClosing.jsx';
import { PassingHero } from './PassingHero.jsx';
import { PassingRoles } from './PassingRoles.jsx';
import { PassingSadhana } from './PassingSadhana.jsx';
import { PassingTransforms } from './PassingTransforms.jsx';
import { PassingWays } from './PassingWays.jsx';
import { PassingWhy } from './PassingWhy.jsx';
import './passing.css';

export const theme = 'dusk';

/**
 * The words stay: large photographs go by from edge to edge while their words stand still on the screen (PassingWindow.jsx), and between them
 * short parts on paper. words, roles, applyTo: ../../README.md
 */
export default function Passing({ words, roles, applyTo }) {
  return (
    <main className="passing">
      <div className="page-part"><PassingHero {...words.hero} /></div>
      <div className="page-part"><PassingWhy {...words.why} /></div>
      <div className="page-part"><PassingTransforms {...words.transforms} /></div>
      <div className="page-part"><PassingSadhana {...words.sadhana} /></div>
      <div className="page-part"><PassingWays {...words.ways} /></div>
      <div className="page-part"><PassingRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><PassingClosing {...words.closing} /></div>
    </main>
  );
}
