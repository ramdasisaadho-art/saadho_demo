/* Two cards in a row are each as high as the row, so that their ways stand on one line (card-drawer.css). While one of
   them is open, or its film plays, the row is another: its neighbour is held as high as it was, and stays as it is. */

const rowOf = (card) => (card.dataset.row ? [...card.parentElement.querySelectorAll(`:scope > [data-row="${card.dataset.row}"]:not(.leaves)`)] : []);
const isMore = (card) => card.matches('.is-open, .has-film');

/** Called before a card opens, or its film begins. */
export function holdRow(card) {
  const row = rowOf(card);
  if (row.some(isMore)) return;
  const rests = row.map((el) => el.offsetHeight);
  row.forEach((el, i) => {
    el.style.setProperty('--row-rest', `${rests[i]}px`);
    el.dataset.holds = '';
  });
}

/** Called as a card is folded, or its film is over: with nothing more in it, its row is what it was. */
export function letRow(card) {
  const row = rowOf(card);
  if (!row.some(isMore)) row.forEach((el) => delete el.dataset.holds);
}
