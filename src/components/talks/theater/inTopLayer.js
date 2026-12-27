import { headerOver } from '#components/talks/read/sheet/useEvening.js';

/** Where a box lies on the screen, as the transform that takes one there that is laid out at the window's corner. */
const to = (box, { left, top, width }) => `translate(${left}px, ${top}px) scale(${width / box.offsetWidth})`;

/** What a card's film lies in at home. It keeps its room there. */
const rectAtHome = (box) => box.parentElement.getBoundingClientRect();

/**
 * How the film of a card, or of a row, is taken over the page (useEvening.js, `onThePage`). A card cuts off what it holds, and its list has layers of its
 * own; and moved in the document, the player would begin anew. So its box is shown in the browser's top layer, from where it stands
 * (a popover), and a transform takes it from there: the player goes on, there and back.
 * tell(isUp): it has been taken up, or is home again
 */
export const inTopLayer = (tell) => ({
  to,
  up(box) {
    const { offsetWidth: w, offsetHeight: h } = box;
    box.dataset.lifted = '';
    Object.assign(box.style, { width: `${w}px`, height: `${h}px`, ...this.home(box) });
    box.parentElement.style.aspectRatio = `${w} / ${h}`;
    box.setAttribute('popover', 'manual');
    box.showPopover();
    tell(true);
  },
  home(box) {
    const rect = rectAtHome(box);
    return { transform: to(box, rect), clipPath: `inset(${headerOver(rect.top) / (rect.width / box.offsetWidth)}px 0 0)` };
  },
  down(box) {
    if (!('lifted' in box.dataset)) return;
    if (box.matches(':popover-open')) box.hidePopover();
    box.removeAttribute('popover');
    delete box.dataset.lifted;
    Object.assign(box.style, { width: '', height: '', clipPath: '', transform: '', transition: '' });
    box.parentElement.style.aspectRatio = '';
    tell(false);
  },
});
