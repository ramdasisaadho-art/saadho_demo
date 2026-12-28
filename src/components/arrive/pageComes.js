/*
  How a page of the talks opens: its parts arrive one after another, once, as one comes to it (styles/motion.css, "How a page opens").
  The list has it (sections/Talks/Talks.astro), and each video's page (pages/talks/[slug].astro). It is written into the page itself before
  what arrives, so nothing is painted sooner, and it waits for no other script. What is under way stands on <html>,
  data-page-comes="parts picture":
    parts     they arrive. Not for one who comes back, or reloads further down, nor where the picture that was pressed grows into its
              place (wayOver.js): all is there at once. Said only until they have arrived, so nothing drawn later arrives like this
    picture   the page's first picture (fetchpriority="high") isn't there yet: it comes once the whole of it is, never from the top down
  <script data-not-with="t q">: an address that asks for one of these is on its way to something else, and its page is simply there.
  Without script everything is, and with reduced motion the parts.
*/

{
  const root = document.documentElement;
  const isBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const asks = new URLSearchParams(location.search);
  const isAsked = document.currentScript.dataset.notWith?.split(' ').some((name) => asks.has(name));
  // (Where one stood as the list was left: useReturn.js)
  const arrives = !isBack && !isAsked && !history.state?.y && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const underWay = new Set(arrives ? ['parts', 'picture'] : ['picture']);
  const tell = () => (underWay.size ? (root.dataset.pageComes = [...underWay].join(' ')) : delete root.dataset.pageComes);
  const done = (what) => underWay.delete(what) && tell();
  tell();

  const ends = ['load', 'error'];
  const hasCome = () => done('picture');
  const isThere = ({ target }) => {
    if (!target.matches?.('img[fetchpriority="high"]')) return;
    ends.forEach((end) => document.removeEventListener(end, isThere, true));
    target.decode().then(hasCome, hasCome);
  };
  // An image's own events don't rise to the page, but they pass it on their way down
  ends.forEach((end) => document.addEventListener(end, isThere, true));

  if (arrives) {
    const arrived = () => done('parts');
    const isRead = new Promise((ready) => addEventListener('DOMContentLoaded', ready, { once: true }));
    // Its first frame, and with a page that melts into this one, whether a picture goes over
    const isSeen = new Promise((ready) => {
      addEventListener('pagereveal', ({ viewTransition: over }) => ready(over?.ready), { once: true });
      requestAnimationFrame(ready);
    });
    // By the clock, and with an end: not what the scroll moves
    const isArriving = ({ timeline, effect }) => timeline === document.timeline && effect.getComputedTiming().endTime < Infinity;
    Promise.allSettled([isRead, isSeen])
      .then(() => 'filmComes' in root.dataset || Promise.allSettled(document.getAnimations().filter(isArriving).map((one) => one.finished)))
      .then(arrived);
    // Left in the middle of it, the page is whole when one comes back
    addEventListener('pagehide', arrived, { once: true });
  }
}
