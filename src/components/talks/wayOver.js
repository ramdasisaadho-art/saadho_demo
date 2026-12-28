import { isPlainClick } from '#lib/links.js';
import { px } from '#lib/motion.js';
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

/** Both pages have to say that they change so. A talk's page always does (COMES), any other only once a talk is pressed there:
    from it to elsewhere the page changes as pages do. */
const AGREES = '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
const agree = (rule) => {
  const says = document.createElement('style');
  says.textContent = rule;
  document.head.append(says);
};

/** A way over that is skipped, here or by the browser, says so by its promises: nobody need hear of it. */
const hush = (over) => [over?.ready, over?.finished].forEach((promise) => promise?.catch(() => {}));

/** For the head of a talk's page. A browser that waited too long for the page skips the way over before it is ever shown, so it is
    hushed at once, and not only as it is shown. On the way there is nothing on the picture (data-film-comes, way-over.css). Built anew for someone who comes back, the page may stand anywhere: it simply changes. */
export const COMES = `{ (${agree})(${JSON.stringify(AGREES)}); const hush = ${hush}; hush(document.activeViewTransition); addEventListener('pagereveal', ({ viewTransition: over }) => { if (!over) return; hush(over); if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return over.skipTransition(); const { dataset } = document.documentElement; dataset.filmComes = ''; const come = () => delete dataset.filmComes; over.finished.then(come, come); }, { once: true }); }`;

/** What was pressed last, or was it that one came back from: { picture, to: the address of its talk's page }. */
let pressed = null;

/** The page is about to be left for a talk's own, at this address, and this picture is that talk's: it goes over. */
export function letGoOver(picture, to) {
  if (!pressed) agree(AGREES);
  pressed = { picture, to };
}

const press = (e) => {
  const link = e.target.closest?.('[data-next] a, a[data-next]');
  if (!link || !isPlainClick(e)) return;
  const next = link.closest('[data-next]');
  letGoOver(next.querySelector('[data-becomes-film]') ?? next.querySelector('.talk-still'), link.pathname);
};

/** Some of it can be seen under the header. */
const isInSight = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > px('--nav-h') && top < window.innerHeight;
};

const root = () => document.documentElement;
/** Gives the picture its name for the way, or with none takes the video's own away. What stays on the screen over it is to stay over it. */
const name = (picture) => {
  const at = picture?.getBoundingClientRect();
  const bar = document.querySelector('.tabbar')?.getBoundingClientRect();
  root().dataset.wayOver = [at?.top < px('--nav-h') && 'header', bar?.height && at?.bottom > bar.top && 'bar'].filter(Boolean).join(' ');
  if (picture) picture.dataset.goesOver = '';
};
const unname = () => {
  delete root().dataset.wayOver;
  delete root().dataset.filmComes;
  delete pressed?.picture?.dataset.goesOver;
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
    if (pressed.picture && isInSight(pressed.picture)) return name(pressed.picture);
  } else if (!film || (!isStep && folderOf(to) !== folderOf(window.location.pathname))) return over.skipTransition();
  // With no picture to go over, the one video melts into the other where it stands, if it is in sight
  if (film && !isInSight(film)) name(null);
}

/** Come back to as it was left, its picture is where it was: the video goes back into it. */
function comeBack({ viewTransition: over }) {
  unname();
  if (!over || !pressed) return;
  hush(over);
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
  document.addEventListener('click', press);
  window.addEventListener('pageswap', leave);
  window.addEventListener('pagereveal', comeBack);
  return () => {
    document.removeEventListener('click', press);
    window.removeEventListener('pageswap', leave);
    window.removeEventListener('pagereveal', comeBack);
  };
}
