import { BrushClosing } from './BrushClosing.jsx';
import { BrushHero } from './BrushHero.jsx';
import { BrushRoles } from './BrushRoles.jsx';
import { BrushSadhana } from './BrushSadhana.jsx';
import { BrushTransforms } from './BrushTransforms.jsx';
import { BrushWays } from './BrushWays.jsx';
import { BrushWhy } from './BrushWhy.jsx';
import './brush.css';

export const theme = 'dusk';

/**
 * By hand: seva is work done with one's hands, and so is this page. Its photographs are painted onto the paper in broad strokes of the brush,
 * and between them it is quiet, titles at the left and words at the right. Each section has a file and a stylesheet of its own.
 */
export default function Brush({ words, roles, applyTo }) {
  return (
    <main>
      <div className="page-part"><BrushHero words={words.hero} /></div>
      <div className="page-part"><BrushWhy words={words.why} /></div>
      <div className="page-part"><BrushTransforms words={words.transforms} /></div>
      <div className="page-part"><BrushSadhana words={words.sadhana} /></div>
      <div className="page-part"><BrushWays words={words.ways} /></div>
      <div className="page-part"><BrushRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><BrushClosing words={words.closing} /></div>
    </main>
  );
}
