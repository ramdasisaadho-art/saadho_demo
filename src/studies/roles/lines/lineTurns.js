import { ms, px, token } from '#lib/motion.js';
import { sheetGrows } from './sheetGrows.js';

const part = (line, name) => line.querySelector(`[data-line="${name}"]`);
/** How far down the window a line stands at the head of it: where its address brings one, so that its department's name is seen over it (role-line.css). */
const headOf = (line) => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(line).scrollMarginTop);

/** Whether something of a line is to be seen under the header. */
export function isInSight(line) {
  const { top, bottom } = line.getBoundingClientRect();
  return bottom > px('--nav-h') && top < window.innerHeight;
}

/** Down to where on the screen nothing lies over the page: there a long sheet's bar stands (role-line.css). */
export const footOfSight = (line) => window.innerHeight - parseFloat(getComputedStyle(part(line, 'bar')).bottom);

/**
 * How far the page goes on so that one sees what has unfolded on a sheet, in px: down to its foot, but not so far that its head goes out of sight.
 * toHead: how far that is;  foot: where on the screen it ends
 */
export const goesOn = (line, toHead, foot) => Math.max(0, Math.min(toHead, foot - footOfSight(line)));

/** Where on the screen that ends which one is to see of an open sheet first: all of it, or in a long one the words that open it, over its bar. */
function beginning(line) {
  const { top, bottom } = line.getBoundingClientRect();
  if (bottom - top < footOfSight(line) - headOf(line)) return bottom;
  return part(line, 'opening').getBoundingClientRect().bottom + part(line, 'bar').offsetHeight * 1.5;
}

/**
 * A role's line opens, or goes back into itself: its sheet grows out of it (sheetGrows.js), and all under it makes room. The line keeps its place, but for
 * two cases. It opens so low that its first words would be out of sight: then the page goes on a little. Or it closes while it is out of sight above:
 * then the page comes back to it. If the end of its sheet was in sight, all under it stays where it is and the line comes to it; else the line comes
 * to the head of the window. And if all of it was out of sight, nothing one sees moves.
 * line:    its <li>, whose parts say what they are: data-line="sheet", "opened" (what unfolds) and "cue" (its button)
 * change:  sets the state, at once
 */
export function lineTurns(line, change) {
  const [sheet, opened, cue] = ['sheet', 'opened', 'cue'].map((name) => part(line, name));
  if (opened.contains(document.activeElement)) cue.focus({ preventScroll: true });
  const { bottom } = line.getBoundingClientRect();
  if (bottom < px('--nav-h')) {
    change();
    window.scrollBy({ top: line.getBoundingClientRect().bottom - bottom, behavior: 'instant' });
    return;
  }
  const turns = () => {
    const was = cue.offsetWidth;
    change();
    // The arrow stands after the words, and these are shorter now, or longer
    const by = (was - cue.offsetWidth) * token('--motion');
    cue.lastElementChild.animate({ translate: [`${by}px`, '0'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
  };
  const goes = (foot, isOpening) => {
    const { top, height } = line.getBoundingClientRect();
    if (isOpening) return goesOn(line, top - headOf(line), beginning(line));
    if (top >= px('--nav-h')) return 0;
    const head = headOf(line);
    return top - (foot < window.innerHeight ? Math.max(head, Math.min(foot, footOfSight(line)) - height) : head);
  };
  sheetGrows(sheet, opened, turns, goes);
}

/**
 * Whoever comes to a role by its address finds it open at the head of the window, and nothing moves. The browser may still be on its own way to it: so
 * once more, when that is over.
 */
export function arrivesAt(line, change) {
  change();
  const goes = () => line.scrollIntoView({ block: 'start', behavior: 'instant' });
  goes();
  requestAnimationFrame(() => requestAnimationFrame(goes));
  part(line, 'cue').focus({ preventScroll: true, focusVisible: false });
}
