/*
  How the page of the talks opens: a small sunrise (find-daybreak.css, "The page opens"). Talks.astro writes this into the page before
  the head, so nothing is painted sooner, and it waits for no other script. What is under way stands on <html>, data-dawns="opens waits":
    opens   the head and the first videos arrive, one after another. Not for one who comes back, or reloads further down: all is
            there at once. Said only until they have arrived, so nothing that is drawn later arrives like this. Nor with reduced motion
    waits   the painting isn't there yet: it comes up by its light once the whole of it is, never from the top down
  Without script all of it is simply there.
*/

{
  const root = document.documentElement;
  const isBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  // (Where one stood as the page was left: useReturn.js)
  const opens = !isBack && !history.state?.y && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const underWay = new Set(opens ? ['opens', 'waits'] : ['waits']);
  const tell = () => (underWay.size ? (root.dataset.dawns = [...underWay].join(' ')) : delete root.dataset.dawns);
  const done = (what) => underWay.delete(what) && tell();
  tell();

  const ends = ['load', 'error'];
  const comes = () => done('waits');
  const isThere = ({ target }) => {
    if (!target.matches?.('.find-daybreak__dawn img')) return;
    ends.forEach((end) => document.removeEventListener(end, isThere, true));
    target.decode().then(comes, comes);
  };
  // An image's own events don't rise to the page, but they pass it on their way down
  ends.forEach((end) => document.addEventListener(end, isThere, true));

  if (opens) {
    const arrived = () => done('opens');
    // By the clock, and with an end: not what the scroll moves
    const isArriving = ({ timeline, effect }) => timeline === document.timeline && effect.getComputedTiming().endTime < Infinity;
    addEventListener('DOMContentLoaded', () => Promise.allSettled(document.getAnimations().filter(isArriving).map((one) => one.finished)).then(arrived));
    // Left in the middle of it, the page is whole when one comes back
    addEventListener('pagehide', arrived, { once: true });
  }
}
