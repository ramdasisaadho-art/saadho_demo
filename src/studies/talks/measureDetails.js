/** Nothing measured yet. */
export const UNMEASURED = { cut: false, crowded: false, beside: Infinity, below: undefined };

/**
 * How a card's details find room (CardsWords): { cut, crowded, beside, below }
 *   cut     what the card says at rest isn't all of it: only then does the whole need a place of its own
 *   crowded the subjects take its place, and there is none left there for Save, which goes with the whole
 *   beside  how many of the questions there is room for where the picture was; the others stand under
 *           the film. All of them, where the details open under the words anyway
 *   below   true where the whole text alone is too long to stand there: then everything is under the film
 * Titles, widths and type differ from card to card, so it is measured, on a copy out of sight.
 */
export function measureDetails(card) {
  const says = card.querySelector('.card-words__says');
  const more = card.querySelector('.card-words__more');
  const cut = Boolean(says) && says.scrollHeight > says.clientHeight + 1;
  let crowded = false;
  if (cut) {
    const line = copyOf(card, '.card-words__subjects');
    if (!line.querySelector('.save-talk')) line.append(...[...more.querySelectorAll('.save-talk')].map((el) => el.cloneNode(true)));
    says.after(line);
    crowded = line.offsetHeight > says.offsetHeight + 1;
    line.remove();
  }
  // As it is where the details have the picture's place
  const { below: was } = card.dataset;
  const brief = card.classList.contains('is-brief');
  delete card.dataset.below;
  card.classList.remove('is-brief');
  const onFilm = getComputedStyle(more).gridRowStart === '1';

  const trial = more.cloneNode(true);
  trial.style.cssText = 'position: absolute; visibility: hidden';
  const whole = trial.querySelector('.card-words__whole');
  if (whole) whole.hidden = !cut;
  trial.querySelectorAll('.card-words__subjects, .card-words__more > .save-talk').forEach((el) => el.remove());
  if (crowded) whole.after(copyOf(card, '.save-talk'));
  if (!cut) whole ? whole.after(copyOf(card, '.card-words__subjects')) : trial.prepend(copyOf(card, '.card-words__subjects'));
  trial.append(...[...card.querySelectorAll('.card-words__under > *')].map((el) => el.cloneNode(true)));
  card.append(trial);
  // With the little it may reach over the film's edges (cards-words.css, is-longer)
  const film = card.querySelector('.card-words__film').offsetHeight + 16;
  const { top } = trial.getBoundingClientRect();
  const feet = [...trial.children].map((el) => el.hidden || el.getBoundingClientRect().bottom - top);
  const asked = [...trial.children].findIndex((el) => el.matches('.talk-question'));
  trial.remove();
  if (was !== undefined) card.dataset.below = was;
  card.classList.toggle('is-brief', brief);

  const first = asked < 0 ? feet.length : asked;
  const below = onFilm && feet[first - 1] > film;
  // A little taller than the film is no harm, if it is all of it
  const all = !onFilm || below || feet.at(-1) <= film * 1.15;
  return { cut, crowded, beside: all ? Infinity : feet.slice(first).filter((foot) => foot <= film).length, below: below || undefined };
}

const copyOf = (card, part) => card.querySelector(part).cloneNode(true);
