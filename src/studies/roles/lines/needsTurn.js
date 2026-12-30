import { comesUp, prefersReducedMotion, px } from '#lib/motion.js';
import { goesOn } from './lineTurns.js';
import { sheetGrows } from './sheetGrows.js';

/** How far under the header the requirements' name stands at least, once the page has gone on to them, in px. */
const CLEAR = 16;

/**
 * The requirements unfold on a role's sheet, or fold, and wherever they unfold, the page goes on so far that one sees them. In a long sheet their name
 * keeps to the window's foot until one comes to its place: pressed there, it leads on to them, also when they are open already.
 * sheet: as sheetGrows has it;  name, needs, foot: their name, they themselves, and what stands under them (Apply)
 * isOpen: whether they are;  change(): sets the state, at once
 */
export function needsTurn({ sheet, name, needs, foot }, isOpen, change) {
  const toThem = () => {
    const { top, bottom } = needs.getBoundingClientRect();
    return goesOn(sheet, top - name.offsetHeight - px('--nav-h') - CLEAR, bottom + parseFloat(getComputedStyle(foot).marginTop) + foot.offsetHeight);
  };
  // (its own place is right over them)
  const isAhead = needs.getBoundingClientRect().top > name.getBoundingClientRect().bottom + 1;
  if (!isAhead) {
    sheetGrows(sheet, needs, change, () => (isOpen ? 0 : toThem()));
    return;
  }
  if (!isOpen) {
    change();
    comesUp(needs);
  }
  window.scrollBy({ top: toThem(), behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
}
