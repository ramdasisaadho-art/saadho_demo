import { BetweenClosing } from './BetweenClosing.jsx';
import { BetweenHero } from './BetweenHero.jsx';
import { BetweenNames } from './BetweenNames.jsx';
import { BetweenRoles } from './BetweenRoles.jsx';
import { BetweenSadhana } from './BetweenSadhana.jsx';
import { BetweenWays } from './BetweenWays.jsx';
import { BetweenWhy } from './BetweenWhy.jsx';
import './between.css';

export const theme = 'dusk';

/**
 * Between the words: large letters on our paper, which move apart, and a photograph opens between them. In the page's name as one comes, in the six
 * names and the roles by a press (part.js), and in the last line.
 * words, roles, applyTo: ../../README.md
 */
export default function Between({ words, roles, applyTo }) {
  return (
    <main className="seva-between">
      <div className="page-part"><BetweenHero words={words.hero} /></div>
      <div className="page-part"><BetweenWhy words={words.why} /></div>
      <div className="page-part"><BetweenNames words={words.transforms} /></div>
      <div className="page-part"><BetweenSadhana words={words.sadhana} /></div>
      <div className="page-part"><BetweenWays words={words.ways} /></div>
      <div className="page-part"><BetweenRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><BetweenClosing words={words.closing} /></div>
    </main>
  );
}
