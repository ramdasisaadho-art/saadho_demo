/**
 * Where an element is laid, { x, y }, from the corner of `within` (one of those it is positioned in), or of the page:
 * whatever moves, turns or scales it just now.
 *
 *   const { y } = laidIn(card);                 // in the page; in the window: y - window.scrollY
 *   const { x, y } = laidIn(line, paper);       // on the paper
 */
export function laidIn(el, within) {
  let x = 0;
  let y = 0;
  for (let at = el; at && at !== within; at = at.offsetParent) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y };
}
