import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { comesBack, STAYS } from './comesBack.js';
import { sheetGrows } from './sheetGrows.js';

/** How far under the header a line stands that the page is brought back to, in px: about where its address brings one (role-line.css). */
const CLEAR = 60;

const part = (line, name) => line.querySelector(`[data-line="${name}"]`);

/** Whether something of a line is to be seen under the header. */
export function isInSight(line) {
  const { top, bottom } = line.getBoundingClientRect();
  return bottom > px('--nav-h') && top < window.innerHeight;
}

/**
 * A role's line opens, or goes back into itself: its sheet grows out of it (sheetGrows.js), and all under it makes room. The line keeps its place, unless
 * it is out of sight above as it closes: then the page comes back to it (comesBack.js); and if all of it was, nothing one sees moves.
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
  comesBack(line, CLEAR, () => sheetGrows(sheet, opened, turns, STAYS));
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
