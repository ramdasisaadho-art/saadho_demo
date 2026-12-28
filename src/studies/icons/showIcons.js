import { showIconDesigns } from '#components/icons/iconDesign.jsx';
import { ICON_SET } from '#components/icons/iconSet.js';
import { artOf } from '#components/icons/strokes.js';
import { penDrawings } from './penDrawings.js';

/*
  Puts other drawings behind the names of the site's list (components/icons/iconSet.js), on the page that is open: what writing another
  line there does for the whole site. Only for the studies and the playground.
*/

/** What only studies ask for. */
export const MORE = { lines: penDrawings.lines, widen: penDrawings.widen };
const SITE = { ...MORE, ...ICON_SET };

const SVG = 'http://www.w3.org/2000/svg';

/** set: { name: a drawing (strokes.js), or a component where a few strokes won't do }; what it doesn't name has the site's own. */
export function showIcons(set = {}) {
  const defs = document.querySelector('.icon-sheet defs');
  const components = {};
  for (const [name, own] of Object.entries(SITE)) {
    const isDrawing = Boolean(set[name]?.art);
    const drawing = isDrawing ? set[name] : own;
    if (ICON_SET[name] === drawing) continue;
    // Whoever moves them looks here
    ICON_SET[name] = drawing;
    const paint = drawing.defs?.match(/id="([^"]+)"/)[1];
    if (paint && !document.getElementById(paint)) {
      const paints = document.createElementNS(SVG, 'g');
      paints.innerHTML = drawing.defs;
      defs.prepend(...paints.childNodes);
    }
    let there = document.getElementById(`icon-${name}`);
    if (!there) {
      there = document.createElementNS(SVG, 'g');
      there.id = `icon-${name}`;
      defs.append(there);
    }
    there.innerHTML = artOf(drawing);
  }
  for (const [name, one] of Object.entries(set)) if (!one.art) components[name] = one;
  showIconDesigns(components);
}
