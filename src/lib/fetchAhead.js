import { prefetch } from 'astro:prefetch';

/*
  A page is fetched as the pointer rests on a link to it, a finger lies on it or the keyboard comes to it, so that it is there at the press.
  Once each, only this site's own, and never on a slow connection or one that saves data (Astro's prefetch() sees to all that). Astro's own
  ways to notice a link are not taken: none is for both a pointer and a finger, and on a slow connection they fetch at the press.

  Only where the browser keeps a page for the press (<link rel="prefetch">: Chrome, Firefox). Safari 27 doesn't, nor has it speculation
  rules. Astro would fetch() the page there, but Safari's press doesn't take what a fetch() has brought, even where the server says it is
  good for a while: each page would only be loaded twice (tried in its engine, December 2026). Once it has it, this is for it too.
*/

/** So long it rests on a link before the page is fetched, in ms: what one only passes over isn't, nor what a finger scrolls by. */
const RESTS = 80;

let at = null;
let timer;

const linkOf = (el) => el?.closest?.('a[href]:not([download], [target="_blank"])') ?? null;

function restsOn(link) {
  if (link === at) return;
  at = link;
  clearTimeout(timer);
  if (link) timer = setTimeout(() => prefetch(link.href), RESTS);
}

if (document.createElement('link').relList.supports?.('prefetch')) {
  // (A finger that begins to scroll is told of as having left)
  document.addEventListener('pointerover', (e) => restsOn(linkOf(e.target)), { passive: true });
  document.addEventListener('pointerout', (e) => restsOn(linkOf(e.relatedTarget)), { passive: true });
  document.addEventListener('focusin', (e) => restsOn(linkOf(e.target)));
  document.addEventListener('focusout', () => restsOn(null));
}
