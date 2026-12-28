import { ICON_SET } from './iconSet.js';
import { artOf } from './strokes.js';

const body = () => {
  const drawings = Object.entries(ICON_SET);
  const defs = new Set(drawings.map(([, { defs }]) => defs).filter(Boolean));
  return `<defs>${[...defs].join('')}${drawings.map(([name, drawing]) => `<g id="icon-${name}">${artOf(drawing)}</g>`).join('')}</defs>`;
};

/** Every icon once, at the top of the page: wherever one stands, it is this one that is seen (Icon.jsx). Drawn as the page is built, never in the browser. */
export const IconSheet = () => <svg className="icon-sheet" width="0" height="0" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: body() }} />;
