import { NARROWEST, WIDEST } from './look.js';
import { thingsIn } from './useCut.js';

/** So far apart it is looked at, going through the widths (px); and so many places can be told one by one. */
const STEP = 16;

/*
  At which widths of the window a piece takes another form: what stood beside something stands under it, or something comes or goes. It
  is found by trying: its frame is made as wide as each in turn and looked at, all at once, so nobody sees it; and what script asks
  of the window's width (asIf.js) counts too.
*/
const isSeen = ({ width, height }) => width > 0 && height > 0;

/** How its parts stand to each other: of each two neighbours, beside or under; and what isn't there. */
function formOf(elements) {
  let form = '';
  for (const el of elements) {
    let last = null;
    for (const child of el.children) {
      const box = child.getBoundingClientRect();
      if (!isSeen(box)) form += '0';
      else {
        if (last) form += box.top >= last.bottom - 1 ? 'u' : box.left >= last.right - 1 ? 'b' : 'o';
        last = box;
      }
    }
    form += '|';
  }
  return form;
}

/** Widths, px, from the narrowest on: the first at which the new form is there. */
export function changesOf(frame, piece, version) {
  const win = frame.contentWindow;
  const own = thingsIn(win, piece, version);
  const things = own.length ? own : [...win.document.querySelectorAll('.stage__room > *')];
  // With what it stands in: two beside each other, or one
  const elements = [...new Set(things.flatMap((thing) => [thing.parentElement, thing, ...thing.querySelectorAll(':not(svg *)')]))];
  const was = frame.width;
  const formAt = (width) => {
    frame.width = width;
    return formOf(elements);
  };
  const found = new Set((win.askedWidths ?? []).filter((width) => width > NARROWEST && width < WIDEST));
  let before = formAt(NARROWEST);
  for (let width = NARROWEST + STEP; width <= WIDEST; width += STEP) {
    const form = formAt(width);
    if (form !== before) {
      let [low, high] = [width - STEP, width];
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (formAt(middle) === before) low = middle;
        else high = middle;
      }
      found.add(high);
    }
    before = form;
  }
  frame.width = was;
  // Two rules for one place are one change
  return [...found].sort((a, b) => a - b).filter((width, i, all) => !i || width - all[i - 1] > 2);
}
