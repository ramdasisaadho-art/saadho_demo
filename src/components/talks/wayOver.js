import { allThere } from '#components/arrive/arrives.js';
import { isPlainClick } from '#lib/links.js';
import { px } from '#lib/motion.js';
import { restUnseen, wake } from './restUnseen.js';
import './way-over.css';

/*
  The way to a talk's page, from the list, from another talk, from what a video's end shows: the picture that was pressed becomes the
  video on the page it leads to, and as one comes back from there it goes back into its place. The browser carries it between the
  two pages; here the picture is only given the name the video has (way-over.css). Where a browser can't, and with reduced motion,
  the page simply changes. So it does wherever it isn't sure: a page the browser hasn't kept is built anew, and may not have that
  picture yet.

  What holds a link to a talk and its picture has `data-next`; the picture is the one with `data-becomes-film` in it,
  or the talk's still (TalkStill).
*/

/** Both pages have to say that they change so. A talk's page says it from the first (COMES), the list as soon as it is watched, and not only
    at a press: a rule that is new has all of a long list styled again. From either to elsewhere the page changes as pages do. */
const AGREES = '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
const agree = (rule) => {
  const says = document.createElement('style');
  says.textContent = rule;
  document.head.append(says);
};

/** A way over that is skipped, here or by the browser, says so by its promises: nobody need hear of it. */
const hush = (over) => [over?.ready, over?.finished].forEach((promise) => promise?.catch(() => {}));

/** For the head of a talk's page. (What the browser skips before the page is ever shown is hushed in SiteLayout, for every page.) On the way
    there is nothing on the picture (data-film-comes, way-over.css). Built anew for someone who comes back, the page may stand anywhere: it simply changes. */
export const COMES = `{ (${agree})(${JSON.stringify(AGREES)}); const hush = ${hush}; addEventListener('pagereveal', ({ viewTransition: over }) => { if (!over) return; hush(over); if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return over.skipTransition(); const { dataset } = document.documentElement; dataset.filmComes = ''; const come = () => delete dataset.filmComes; over.finished.then(come, come); }, { once: true }); }`;

let isAgreed = false;
/** What was pressed last, or was it that one came back from: { picture, to: the address of its talk's page }. */
let pressed = null;

/** The page is about to be left for a talk's own, at this address, and this picture is that talk's: it goes over. */
export function letGoOver(picture, to) {
  pressed = { picture, to };
}

const press = (e) => {
  const link = e.target.closest?.('[data-next] a, a[data-next]');
  // (A card has links to its subjects too)
  if (!link || !/\/talks\/[^/]+$/.test(link.pathname) || !isPlainClick(e)) return;
  const next = link.closest('[data-next]');
  // The browser is about to take its picture of the page: nothing in it is half on its way
  allThere();
  letGoOver(next.querySelector('[data-becomes-film]') ?? next.querySelector('.talk-still'), link.pathname);
  restUnseen(document.querySelectorAll('[data-next]'));
};

/** Some of it can be seen under the header. */
const isInSight = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > px('--nav-h') && top < window.innerHeight;
};

const isTalksOwn = () => Boolean(document.querySelector('.talk-page'));
const root = () => document.documentElement;
/** This stays on the screen, and nothing covers it, as a theater does. */
const stays = (el, at = el) => {
  if (!at) return false;
  const { left, top, width, height } = at.getBoundingClientRect();
  return el.contains(document.elementFromPoint(left + width / 2, top + height / 2));
};
/** Chrome has a picture of a page only from its top down to the largest its graphics can hold, and nothing at all of what is further down. */
const HOLDS = 8192;
const isDeep = () => (window.scrollY + window.innerHeight) * window.devicePixelRatio > HOLDS;
/** What is on the screen of this, in pieces small enough: a card, a year's name. */
const seenIn = (el) =>
  [...el.children].flatMap((one) => {
    const { top, bottom, height } = one.getBoundingClientRect();
    if (height && (bottom <= 0 || top >= window.innerHeight)) return [];
    return height && height < 3 * window.innerHeight ? [one] : seenIn(one);
  });
/** Gives the picture its name for the way, or with none takes the video's own away. The header and the phone's bar are to stay over it.
    Far down a long page that is left, each piece in sight has a name of its own (way-over.css). */
const name = (picture, isFarDown = false) => {
  const at = picture?.getBoundingClientRect();
  const [nav, bar] = ['.nav', '.tabbar'].map((one) => document.querySelector(one));
  root().dataset.wayOver = [
    (isFarDown || at?.top < px('--nav-h')) && stays(nav, nav.querySelector('.nav__logo')) && 'header',
    bar && (isFarDown || at?.bottom > bar.getBoundingClientRect().top) && stays(bar) && 'bar',
    isFarDown && 'page',
  ].filter(Boolean).join(' ');
  if (isFarDown)
    seenIn(document.querySelector('main')).forEach((piece, i) => {
      piece.dataset.goesWithPage = '';
      piece.style.viewTransitionName = `page-${i}`;
    });
  if (!picture) return;
  picture.dataset.goesOver = '';
  // (at-end.css. Not asked for there by :has(), which has a whole list styled again)
  picture.closest('.at-end')?.closest('.film').setAttribute('data-lets-go', '');
};
const unname = () => {
  delete root().dataset.wayOver;
  delete root().dataset.filmComes;
  delete pressed?.picture?.dataset.goesOver;
  for (const piece of document.querySelectorAll('[data-goes-with-page]')) {
    delete piece.dataset.goesWithPage;
    piece.style.viewTransitionName = '';
  }
  document.querySelector('[data-lets-go]')?.removeAttribute('data-lets-go');
};

const pathOf = (url) => new URL(url).pathname;
const folderOf = (path) => path.slice(0, path.lastIndexOf('/'));

function leave({ viewTransition: over, activation }) {
  if (!over) return;
  hush(over);
  const film = document.querySelector('.talk-page__film');
  // Where to, the browser doesn't always say of a step back or forward: whether the video goes back into a picture, the page that comes knows
  const isStep = activation.navigationType === 'traverse';
  const to = isStep ? null : pathOf(activation.entry.url);
  if (!isStep && pressed?.to === to) {
    if (pressed.picture && isInSight(pressed.picture)) return name(pressed.picture, isDeep());
  } else if (!film || (!isStep && folderOf(to) !== folderOf(window.location.pathname))) return over.skipTransition();
  // With no picture to go over, the one video melts into the other where it stands, if it is in sight
  if (film && !isInSight(film)) name(null);
}

/** Come back to as it was left, its picture is where it was: the video goes back into it. */
function comeBack({ viewTransition: over }) {
  unname();
  if (!over) return wake();
  hush(over);
  if (!pressed) {
    // Built anew for someone who comes back, the list is not yet as it was. (A talk's page has its own word on that: COMES)
    if (!isTalksOwn()) over.skipTransition();
    return;
  }
  over.finished.then(wake, wake);
  const { from } = window.navigation?.activation ?? {};
  if (!from?.url || pathOf(from.url) !== pressed.to || !pressed.picture?.isConnected || !isInSight(pressed.picture)) {
    over.skipTransition();
    return;
  }
  name(pressed.picture);
  root().dataset.filmComes = 'back';
  over.finished.then(unname, unname);
}

/** Watches this page being left for a talk's, and come back to; returns how to stop. For an effect. */
export function watchTheWayOver() {
  if (!isAgreed && !isTalksOwn()) agree(AGREES);
  isAgreed = true;
  document.addEventListener('click', press);
  window.addEventListener('pageswap', leave);
  window.addEventListener('pagereveal', comeBack);
  return () => {
    document.removeEventListener('click', press);
    window.removeEventListener('pageswap', leave);
    window.removeEventListener('pagereveal', comeBack);
  };
}
