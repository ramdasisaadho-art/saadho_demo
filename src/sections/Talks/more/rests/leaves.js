import { becomes } from './becomes.js';
import { EDGE, drawOut, endAll, layFor, likenessOf, move, standsOver, standsUnder, travels } from './leaf.js';

/**
 * The list is about to begin at another time. All that is in sight lies on a leaf of the page's paper, over the screen, and at
 * the press the leaf glides down and uncovers the list that begins there from its top on, as at a threshold (opens.js): so the
 * page is never empty. Everything goes as one picture, the page's head and an open list of years with it, and its light is gone before
 * the leaf's edge comes by, so that nothing is read through anything. What goes on to a place of its own (data-goes) isn't on it.
 * list: what holds the films and the foot (data-list), `data-away` until it has changed (useLeap.js)
 * Reduced motion: the leaf goes by light
 */
export function leaves(list) {
  endAll();
  const leaf = document.createElement('div');
  leaf.className = 'rest-leaf rest-leaf--whole';
  const picture = leaf.appendChild(document.createElement('div'));
  const own = [...list.querySelectorAll('article, [data-head], .newer-talks, .rest-mark, [data-part="more"]')].filter((el) => !el.parentElement.closest('[data-part="more"]'));
  // The page's head first: the list may reach into its foot
  const heads = standsOver(list);
  const likenesses = new Map();
  const seen = [...heads, ...own, ...standsUnder(list)].map((el) => [el, el.getBoundingClientRect()]);
  for (const [el, { top, bottom, left, width, height }] of seen) {
    if (!height || top > window.innerHeight || bottom < 0) continue;
    const isFilm = el.matches('article');
    // A film stands in its list's own grid, whose sizes it goes by; and is no article, which the list would count as one of its own
    const place = isFilm ? el.parentElement.cloneNode(false) : document.createElement('div');
    place.append(isFilm ? plainOf(likenessOf(el)) : likenessOf(el));
    if (isFilm) place.style.gridTemplateColumns = '100%';
    // Its place over its films is for the list only (RestMarks.jsx)
    else if (el.matches('.rest-mark')) Object.assign(place.firstElementChild.style, { top: '', left: '' });
    else if (heads.includes(el)) {
      likenesses.set(el, place.firstElementChild);
      holdLight(el, place.firstElementChild);
    }
    // The years that are open lie over the films
    if (el.querySelector('[aria-expanded="true"]')) place.style.zIndex = 1;
    Object.assign(place.style, { position: 'absolute', margin: 0, top: `${top + EDGE}px`, left: `${left}px`, width: `${width}px` });
    picture.append(place);
  }
  // It is no ground for the header and the bottom bar to go by: they turn to what comes
  picture.querySelectorAll('[data-nav]').forEach((one) => one.removeAttribute('data-nav'));
  list.append(leaf);
  if (travels()) move(picture, { opacity: [1, 0] }, '--dur', '--ease-tone', { fill: 'both' });
  // …and stands as it does, also what the page's scrolling draws: the page is about to be elsewhere
  heads.filter((el) => likenesses.has(el)).forEach((el) => {
    const stood = drawnByScroll(el);
    drawnByScroll(likenesses.get(el)).forEach((one, i) => {
      one.pause();
      if (stood[i]?.currentTime) one.currentTime = stood[i].currentTime;
    });
  });
  const goes = travels()
    ? move(leaf, { transform: ['none', 'translateY(100%)'] }, '--dur-bloom', '--ease-unfold', { fill: 'both' })
    : move(leaf, { opacity: [1, 0] }, '--dur', '--ease-tone', { fill: 'both' });
  layFor(list, leaf, [goes]);
}

const drawnByScroll = (el) => el.getAnimations({ subtree: true }).filter(({ timeline }) => timeline !== document.timeline);

/** A likeness keeps the light each of its parts has, whatever the head it is of turns to once the page is elsewhere. */
function holdLight(el, likeness) {
  const parts = [el, ...el.querySelectorAll('*')].map((one) => getComputedStyle(one)).map(({ opacity, visibility }) => ({ opacity, visibility, transition: 'none' }));
  [likeness, ...likeness.querySelectorAll('*')].forEach((one, i) => Object.assign(one.style, parts[i]));
}

function plainOf(article) {
  const plain = document.createElement('div');
  for (const { name, value } of article.attributes) plain.setAttribute(name, value);
  plain.append(...article.childNodes);
  return plain;
}

/**
 * …and it has begun there: the films are drawn out under the leaf's edge, and the name that was pressed goes to its place over them.
 * from: that name, as partOf (becomes.js) gives it, or null;  within: what it lies in on its way
 */
export function lands(articles, from, within) {
  const head = articles[0]?.closest('section').querySelector('[data-head]');
  if (head && from) becomes({ name: from }, head, within);
  drawOut(articles);
}
