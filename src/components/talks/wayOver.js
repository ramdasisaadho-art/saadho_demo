import './way-over.css';

/*
  The way from a talk to the next: the picture that was pressed becomes the film on the page it leads to. The browser
  carries it between the two pages; here the picture is only given the name the film has (way-over.css). Where a
  browser can't, and with reduced motion, the page simply changes.

  What holds a link to a talk and its picture has `data-next`; the picture is the one with `data-becomes-film` in it,
  or the talk's still (TalkStill).
*/

/** A way over that is skipped, here or by the browser, says so by its promises: nobody need hear of it. */
const hush = (over) => [over?.ready, over?.finished].forEach((promise) => promise?.catch(() => {}));

/** The same on the page that comes, in its head: a browser that waited too long for the page skips it before it is
    ever shown, so not only as it is shown. */
// TODO(motion, low): fault: "All talks" on a talk's page leaves an error in the console of /talks: "InvalidStateError: Transition was aborted because of invalid state. ViewTransition opt-in disabled". Chrome
// begins the way over and gives it up, as the page that comes has not agreed to it; that page has a `document.activeViewTransition` too, and there nobody hushes it. Put COMES in the head of every page
// that a talk's page leads to (tried by hand: the error is gone). It is needless once /talks has the rule itself (the TODO in way-over.css, which the owner has decided).
export const COMES = `{ const hush = ${hush}; hush(document.activeViewTransition); addEventListener('pagereveal', (e) => hush(e.viewTransition), { once: true }); }`;

const pictureOf = (pathname) => {
  const link = [...document.querySelectorAll('[data-next] a, a[data-next]')].find((a) => a.pathname === pathname);
  const next = link?.closest('[data-next]');
  return next?.querySelector('[data-becomes-film]') ?? next?.querySelector('.talk-still');
};

const onScreen = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

/** Watches this page being left; returns how to stop. */
export function watchTheWayOver() {
  const page = document.documentElement;
  let picture = null;
  const leave = (e) => {
    if (!e.viewTransition) return;
    hush(e.viewTransition);
    // Back and forward go to where one was, which may be far down the page
    if (e.activation?.navigationType === 'traverse') return e.viewTransition.skipTransition();
    picture = pictureOf(new URL(e.activation.entry.url).pathname);
    if (picture && onScreen(picture)) picture.dataset.goesOver = '';
    // With no picture to go over, the one film melts into the other where it stands, if it is in sight
    else if (onScreen(document.querySelector('.talk-page__film'))) return;
    page.dataset.wayOver = '';
  };
  // The page may be come back to as it was left
  const come = () => {
    delete page.dataset.wayOver;
    delete picture?.dataset.goesOver;
  };
  window.addEventListener('pageswap', leave);
  window.addEventListener('pageshow', come);
  return () => {
    window.removeEventListener('pageswap', leave);
    window.removeEventListener('pageshow', come);
  };
}
