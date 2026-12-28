import { OWN_SET, setNamed } from './icons/sets.js';
import { onStudyPage } from './place.js';
import { choicesOf, kindOf } from './looks/readySets.js';

/*
  What goes along as one follows a link from a study page.
    From talk to talk, and from article to article: all that is chosen, so that a design can be tried by going on. What the address says of the one talk (a moment,
    what was searched for) stays behind.
    To any other page that has a study: the icon set, for it is one across the site. With the site's own set, links are as they are.
*/

/** Lists whose items have a study each. */
const ITEM = /^\/study\/(talks|articles)\/[^/]+$/;
const listOf = (path) => ITEM.exec(path)?.[1];
const OF_THE_TALK = ['t', 'q', 'play'];

/** Where a link leads with what is to go along, or nothing where it leads as it says.  pages: the addresses that have a study, besides the talks' and the articles' own */
function onward(link, pages) {
  const url = new URL(link.href);
  const here = window.location;
  if (url.origin !== here.origin || link.getAttribute('href').startsWith('#')) return undefined;
  const chosen = new URLSearchParams(here.search);
  const add = (key, value) => !url.searchParams.has(key) && url.searchParams.set(key, value);

  const set = setNamed(choicesOf(here).get('icons')).name;
  const path = url.pathname.replace(/^\/study(?=\/)/, '').replace(/(.)\/$/, '$1');
  if (set !== OWN_SET && (pages.includes(path) || /^\/(talks|articles)\//.test(path))) {
    url.pathname = `/study${path}`;
    add('icons', set);
  }
  const list = listOf(url.pathname);
  if (list && here.pathname.startsWith(`/study/${list}`)) {
    for (const [key, value] of chosen) if (!OF_THE_TALK.includes(key) && (key !== 'set' || kindOf(url.pathname) === kindOf(here.pathname))) add(key, value);
  }
  return url.href === link.href ? undefined : url.href;
}

export function keepChoices(pages) {
  const keep = (e) => {
    const link = e.target.closest?.('a[href]');
    // The tools' own ways lead where they say
    if (!link || link.closest('.tool') || !onStudyPage()) return;
    const to = onward(link, pages);
    if (!to) return;
    // Only for this one time: another set may be chosen before the next, and the page is still there when one comes back
    const said = link.getAttribute('href');
    link.href = to;
    setTimeout(() => link.setAttribute('href', said));
  };
  const presses = ['click', 'auxclick'];
  presses.forEach((press) => document.addEventListener(press, keep, true));
  return () => presses.forEach((press) => document.removeEventListener(press, keep, true));
}
