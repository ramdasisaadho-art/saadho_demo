import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';
import { WalkHero } from './WalkHero.jsx';
import { WalkRoles } from './WalkRoles.jsx';
import { WalkSadhana } from './WalkSadhana.jsx';
import { WalkTransforms } from './WalkTransforms.jsx';
import { WalkWays } from './WalkWays.jsx';
import { WalkWhy } from './WalkWhy.jsx';
import './walk.css';

export const theme = 'dusk';

/**
 * The walk: one paper from the first line to the footer, and photographs of different sizes that lead down it to the open roles, sorted by what one can
 * offer. The first photograph and that of the roles have no edge (PaperPhoto.jsx).
 * words, roles, applyTo: ../../README.md
 */
export default function Walk({ words, roles, applyTo }) {
  const { heading, line, button } = words.closing;
  return (
    <main className="walk">
      <div className="page-part"><WalkHero {...words.hero} /></div>
      <div className="page-part"><WalkWhy {...words.why} /></div>
      <div className="page-part"><WalkTransforms {...words.transforms} /></div>
      <div className="page-part"><WalkSadhana {...words.sadhana} /></div>
      <div className="page-part"><WalkWays {...words.ways} /></div>
      <div className="page-part"><WalkRoles words={words.roles} ways={words.ways.items} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><ClosingCall text={heading} note={line} cta={{ label: button.label, href: button.to }} /></div>
    </main>
  );
}
