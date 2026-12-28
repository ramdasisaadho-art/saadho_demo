import { playerScale } from '#components/talks/fitPlayer.js';
import { headerOver } from '#components/talks/read/sheet/useEvening.js';

/** Where a box lies on the screen, as the transform that takes one there that is laid out at the window's corner. */
const at = ({ left, top }, scale) => `translate(${left}px, ${top}px) scale(${scale})`;

/**
 * How the film of a card, or of a row, is taken over the page (useEvening.js, `onThePage`). A card cuts off what it holds, and its list has layers of its
 * own; and moved in the document, the player would begin anew. So its box is shown in the browser's top layer, from where it stands
 * (a popover), and a transform takes it from there: the player goes on, there and back.
 */
export const inTopLayer = {
  to: (box, rect, scale) => at(rect, scale),
  up(box) {
    // Keep the card's fractional size, even if it's drawn smaller in an open card. Rounding here moves both the player and the row below.
    const { width, height } = getComputedStyle(box);
    const home = this.home(box);
    box.dataset.lifted = '';
    Object.assign(box.style, { width, height, ...home });
    box.parentElement.style.aspectRatio = `${parseFloat(width)} / ${parseFloat(height)}`;
    box.setAttribute('popover', 'manual');
    box.showPopover();
  },
  home(box) {
    const rect = box.parentElement.getBoundingClientRect();
    const scale = playerScale(box, rect);
    return { transform: at(rect, scale), clipPath: `inset(${headerOver(rect.top) / scale}px 0 0)` };
  },
  down(box) {
    if (!('lifted' in box.dataset)) return;
    if (box.matches(':popover-open')) box.hidePopover();
    box.removeAttribute('popover');
    delete box.dataset.lifted;
    Object.assign(box.style, { width: '', height: '', clipPath: '', transform: '', transition: '' });
    box.parentElement.style.aspectRatio = '';
  },
};
