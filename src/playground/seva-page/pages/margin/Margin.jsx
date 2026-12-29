import { MarginClosing } from './MarginClosing.jsx';
import { MarginHero } from './MarginHero.jsx';
import { MarginRoles } from './MarginRoles.jsx';
import { MarginSadhana } from './MarginSadhana.jsx';
import { MarginTransforms } from './MarginTransforms.jsx';
import { MarginWays } from './MarginWays.jsx';
import { MarginWhy } from './MarginWhy.jsx';
import { MarginWide } from './MarginWide.jsx';
import './margin.css';

export const theme = 'dusk';

/**
 * The wide margin: a book's page. One column of words in the articles' reading letters; in the margin at its left stand the names, in the one at its
 * right what goes with the words: a small photograph, and beside each open role what it asks for. Every section keeps to these three columns (margin.css).
 * Each role is told whole, and an index goes along (RoleIndex.jsx).
 * words, roles, applyTo: ../../README.md
 */
export default function Margin({ words, roles, applyTo }) {
  return (
    <main className="seva-margin">
      <div className="page-part"><MarginHero words={words.hero} /></div>
      <div className="page-part"><MarginWhy words={words.why} /></div>
      <div className="page-part"><MarginTransforms words={words.transforms} /></div>
      <div className="page-part"><MarginWide /></div>
      <div className="page-part"><MarginSadhana words={words.sadhana} /></div>
      <div className="page-part"><MarginWays words={words.ways} /></div>
      <div className="page-part"><MarginRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><MarginClosing words={words.closing} /></div>
    </main>
  );
}
