import { becomes } from './becomes.js';
import { EDGE, drawOut, endAll, layFor, likenessOf, move, standsUnder, travels } from './leaf.js';

/**
 * The list is about to begin at another time. All that is in sight lies on a leaf of the page's paper, over the screen, and at
 * the press the leaf glides down and uncovers the list that begins there from its top on, as at a threshold (opens.js): so the
 * page is never empty. What goes on to a place of its own (data-goes) isn't on it.
 * list: what holds the films and the foot (data-list), `data-away` until it has changed (useLeap.js)
 * Reduced motion: the leaf goes by light
 */
export function leaves(list) {
  endAll();
  const leaf = document.createElement('div');
  leaf.className = 'rest-leaf rest-leaf--whole';
  const own = [...list.querySelectorAll('article, [data-head], .newer-talks, .rest-mark, [data-part="more"]')].filter((el) => !el.parentElement.closest('[data-part="more"]'));
  const seen = [...own, ...standsUnder(list)].map((el) => [el, el.getBoundingClientRect()]);
  for (const [el, { top, bottom, left, width, height }] of seen) {
    if (!height || top > window.innerHeight || bottom < 0) continue;
    const isFilm = el.matches('article');
    // A film stands in its list's own grid, whose sizes it goes by; and is no article, which the list would count as one of its own
    const place = isFilm ? el.parentElement.cloneNode(false) : document.createElement('div');
    place.append(isFilm ? plainOf(likenessOf(el)) : likenessOf(el));
    if (isFilm) place.style.gridTemplateColumns = '100%';
    Object.assign(place.style, { position: 'absolute', margin: 0, top: `${top + EDGE}px`, left: `${left}px`, width: `${width}px` });
    leaf.append(place);
    // TODO(motion, mid): improvement: a year chosen in the row at the list's foot: between about 225 and 360 ms the films that go and those that come are seen through each other. Each goes by light in --dur-slow, while the leaf that
    // uncovers the new ones is on its way. Let what goes be gone sooner (--dur, or --dur-quick with the leaf's paper staying whole), so that nothing is read through anything. Check at a tenth of the speed.
    // It goes as the leaf goes, so that what is uncovered is soon alone
    if (travels()) move(place, { opacity: [1, 0] }, '--dur-slow', '--ease-tone', { fill: 'both' });
  }
  list.append(leaf);
  const goes = travels() ? move(leaf, { transform: ['none', 'translateY(100%)'] }, '--dur-bloom', '--ease-unfold', { fill: 'both' }) : move(leaf, { opacity: [1, 0] }, '--dur', '--ease-tone', { fill: 'both' });
  layFor(list, leaf, [goes]);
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
