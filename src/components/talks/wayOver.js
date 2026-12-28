import { allThere } from '#components/arrive/arrives.js';
import { isPlainClick } from '#lib/links.js';
import { px } from '#lib/motion.js';
import { restUnseen, wake } from './restUnseen.js';
import './way-over.css';

/*
  The way to a talk's page, from the list, from another talk, from what a video's end shows, and to an article's: the picture that was
  pressed becomes the video, or the photo, on the page it leads to ([data-way-place]), and as one comes back from there it goes back into its place. The browser carries it between the
  two pages; here the picture is only given the name the video has (way-over.css). Where it isn't sure, the one page melts into the other
  as all pages do (layouts/page-fade.css), or goes before the other comes (layouts/breath.css): a page the browser hasn't kept is built anew, and may not have that picture yet. Where a
  browser can't, and with reduced motion, the page simply changes.

  What holds a link to a talk or an article and its picture has `data-next`; the picture is the one with `data-becomes-film` in it,
  or the talk's still (TalkStill).
*/

/** For the head of the page it leads to. On the way there is nothing on the picture (data-film-comes, way-over.css); if none came over, the page
    comes as any other. Built anew for someone who comes back, the page may stand anywhere: its film comes with it. */
export const COMES = `addEventListener('pagereveal', ({ viewTransition: over }) => {
  if (!over) return;
  const { dataset } = document.documentElement;
  const isBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const says = isBack ? 'wayOver' : 'filmComes';
  dataset[says] = '';
  const done = () => delete dataset[says];
  over.finished.then(done, done);
  const goesOver = () => document.getAnimations().some(({ effect }) => effect.pseudoElement === '::view-transition-group(film)');
  if (!isBack) over.ready.then(() => goesOver() || done(), done);
}, { once: true });`;

/** What was pressed last, or was it that one came back from: { picture, to: the address of its talk's page }. */
let pressed = null;

/** The page is about to be left for a talk's own, at this address, and this picture is that talk's: it goes over. */
export function letGoOver(picture, to) {
  pressed = { picture, to };
}

/** The pages a picture goes over to. */
const LEADS = /\/(talks|articles)\/[^/]+$/;

const press = (e) => {
  const link = e.target.closest?.('a[href]');
  if (!link || link.origin !== window.location.origin || link.pathname === window.location.pathname || !isPlainClick(e)) return;
  // The browser is about to take its picture of the page: nothing in it is half on its way
  allThere();
  restUnseen(document.querySelectorAll('[data-next]'));
  const next = link.closest('[data-next]');
  // (A card has links to its subjects too)
  if (next && LEADS.test(link.pathname)) letGoOver(next.querySelector('[data-becomes-film]') ?? next.querySelector('.talk-still'), link.pathname);
};

/** Some of it can be seen under the header. */
const isInSight = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > px('--nav-h') && top < window.innerHeight;
};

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
    seenIn(document.getElementById('page')).forEach((piece, i) => {
      piece.dataset.goesWithPage = '';
      piece.style.viewTransitionName = `page-${i}`;
    });
  if (!picture) return;
  picture.dataset.goesOver = '';
  // A photo is framed by what it is of (way-over.css)
  const photo = picture.querySelector('.photo');
  if (photo) root().style.setProperty('--way-at', photo.style.objectPosition);
  // (at-end.css. Not asked for there by :has(), which has a whole list styled again)
  picture.closest('.at-end')?.closest('.film').setAttribute('data-lets-go', '');
};
const unname = () => {
  delete root().dataset.wayOver;
  delete root().dataset.filmComes;
  root().style.removeProperty('--way-at');
  delete pressed?.picture?.dataset.goesOver;
  for (const piece of document.querySelectorAll('[data-goes-with-page]')) {
    delete piece.dataset.goesWithPage;
    piece.style.viewTransitionName = '';
  }
  document.querySelector('[data-lets-go]')?.removeAttribute('data-lets-go');
};

const pathOf = (url) => new URL(url).pathname;
const folderOf = (path) => path.slice(0, path.lastIndexOf('/'));

/** Once it has been left, a page that is revealed again is the one the browser has kept. */
let isKept = false;

function leave({ viewTransition: over, activation }) {
  isKept = true;
  if (!over) return;
  const film = document.querySelector('[data-way-place]');
  // Where to, the browser doesn't always say of a step back or forward: whether the video goes back into a picture, the page that comes knows
  const isStep = activation.navigationType === 'traverse';
  const to = isStep ? null : pathOf(activation.entry.url);
  if (!isStep && pressed?.to === to && pressed.picture && isInSight(pressed.picture)) return name(pressed.picture, isDeep());
  // With no picture to go over, the one video melts into the other where it stands, if it is in sight. To any other page it goes with its own
  // or in a breath (layouts/breath.css), which is seen only if the browser has a picture of the page to let go
  const isBreath = root().dataset.change === 'breath';
  const mayMelt = isStep || pressed?.to === to || (!isBreath && folderOf(to) === folderOf(window.location.pathname));
  if (film ? !(mayMelt && isInSight(film)) : isBreath) name(null, isBreath && isDeep());
}

/** Come back to as it was left, its picture is where it was: the video goes back into it. */
function comeBack({ viewTransition: over }) {
  // Seen for the first time, a talk's page has its own word on that: COMES
  if (!isKept) return;
  unname();
  if (!over) return wake();
  over.finished.then(wake, wake);
  const { from } = window.navigation?.activation ?? {};
  const isFromIt = pressed && from?.url && pathOf(from.url) === pressed.to;
  if (isFromIt && pressed.picture?.isConnected && isInSight(pressed.picture)) {
    name(pressed.picture);
    root().dataset.filmComes = 'back';
  } else name(null);
  over.finished.then(unname, unname);
}

/** Watches this page being left for a talk's, and come back to; returns how to stop. For an effect. */
export function watchTheWayOver() {
  document.addEventListener('click', press);
  window.addEventListener('pageswap', leave);
  window.addEventListener('pagereveal', comeBack);
  return () => {
    document.removeEventListener('click', press);
    window.removeEventListener('pageswap', leave);
    window.removeEventListener('pagereveal', comeBack);
  };
}
