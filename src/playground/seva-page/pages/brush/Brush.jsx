import { RolesLeaf } from '#studies/roles/leaf/RolesLeaf.jsx';
import { rolesSection } from '../../given/rolesSection.js';
import { BrushClosing } from './BrushClosing.jsx';
import { BrushHero } from './BrushHero.jsx';
import { BrushSadhana } from './BrushSadhana.jsx';
import { BrushTitle } from './BrushTitle.jsx';
import { BrushTransforms } from './BrushTransforms.jsx';
import { BrushWays } from './BrushWays.jsx';
import { BrushWhy } from './BrushWhy.jsx';

export const theme = 'dusk';

/**
 * By hand: seva is work done with one's hands, and so is this page. Its photographs are painted onto the paper in broad strokes of the brush,
 * and between them it is quiet, titles at the left and words at the right. Each section has a file and a stylesheet of its own;
 * the open roles are a study of the site's page now, and drawn from there.
 */
export default function Brush({ words, roles }) {
  return (
    <main>
      <div className="page-part"><BrushHero words={words.hero} /></div>
      <div className="page-part"><BrushWhy words={words.why} /></div>
      <div className="page-part"><BrushTransforms words={words.transforms} /></div>
      <div className="page-part"><BrushSadhana words={words.sadhana} /></div>
      <div className="page-part"><BrushWays words={words.ways} /></div>
      <div className="page-part"><RolesLeaf {...rolesSection(words.roles, roles)} title={<BrushTitle>{words.roles.heading}</BrushTitle>} /></div>
      <div className="page-part"><BrushClosing words={words.closing} /></div>
    </main>
  );
}
