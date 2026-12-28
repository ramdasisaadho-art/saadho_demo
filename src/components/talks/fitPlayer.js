/*
  YouTube's buttons have one size on the screen, wherever its film is drawn larger or smaller than it is laid out (film.css, --film-signs).
  Its player is then laid out for the size it is seen at. That is done once, when the film stands still: never while it moves.
*/

/** It stands still once it hasn't moved for so long, in ms. */
const STILL_MS = 120;
/** Less of a difference than this isn't worth laying the player out again. */
const WORTH = 0.02;
/** How long the picture is held over the change, in ms. */
const HELD_MS = 140;

const waiting = new Set();

/**
 * The film in this box is drawn at another size, or is about to be: once it stands still its player is laid out for it.
 * box: what is moved, scaled or taken elsewhere, with one film in it
 * to:  how many times larger than laid out it will be drawn. Nothing being seen of the player yet, it is laid out for that at once
 */
export async function fitPlayer(box, to) {
  const film = box.querySelector('.film');
  if (!film) return;
  if (to && !hasBegun(film)) put(film, to);
  if (waiting.has(box)) return;
  waiting.add(box);
  await atRest(box);
  waiting.delete(box);
  if (!film.isConnected || !box.offsetWidth) return;
  const is = box.getBoundingClientRect().width / box.offsetWidth;
  const was = Number(film.style.getPropertyValue('--film-grows')) || 1;
  if (Math.abs(is / was - 1) < WORTH) return;
  if (is > was && hasBegun(film)) held(film, () => put(film, is));
  else put(film, is);
}

const hasBegun = (film) => film.classList.contains('has-begun');
const put = (film, grows) => film.style.setProperty('--film-grows', grows.toFixed(4));

async function atRest(box) {
  for (let last; ; ) {
    await Promise.allSettled(box.getAnimations().map((one) => one.finished));
    const { left, top, width } = box.getBoundingClientRect();
    const now = [left, top, width].join();
    if (now === last) return;
    last = now;
    await new Promise((done) => setTimeout(done, STILL_MS));
  }
}

/**
 * Chrome draws a frame of another site by itself: made larger, its old picture is seen for a moment, small in the corner of its new place. So the
 * picture that was there is held over it meanwhile (a view transition of the film alone). Safari needs none of it: there both change at once.
 */
function held(film, change) {
  if (!navigator.userAgentData || !document.startViewTransition || document.activeViewTransition) return change();
  const root = document.documentElement;
  root.dataset.filmHeld = '';
  film.style.viewTransitionName = 'film-held';
  const over = document.startViewTransition(change);
  over.ready.then(() => root.animate({ opacity: [1, 1] }, { duration: HELD_MS, pseudoElement: '::view-transition-old(film-held)' })).catch(() => {});
  return over.finished.finally(() => {
    delete root.dataset.filmHeld;
    film.style.viewTransitionName = '';
  });
}
