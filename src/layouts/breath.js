/*
  Says on the page that comes whether it comes in a breath (breath.css): <html data-breathes>, for as long as it does, and "alone" where no
  picture goes over to it (components/talks/wayOver.js), so that its own comes too; "whole" where it has no opening, for one comes back to it,
  or is led to a place in it: all of it is there as soon as the old page has gone. It does where either of the two pages asks for it
  (data-change="breath"). In the head of every page, before anything is drawn; where the browser has no such change, or it is skipped, the
  page is simply there.
*/
{
  const root = document.documentElement;
  const WORD = 'breath';
  const asks = root.dataset.change === WORD;
  const done = () => delete root.dataset.breathes;
  // A page that asks leaves its address for the one that comes after it, and long before: written as it is left, that one may not have it
  // yet. (Storage may be shut: then only the way to such a page is a breath)
  const said = (act) => {
    try {
      return act(sessionStorage);
    } catch {
      return null;
    }
  };
  const leavesWord = () => asks && said((kept) => kept.setItem(WORD, location.pathname));
  const wasAsked = () => {
    const from = window.navigation?.activation?.from?.url ?? document.referrer;
    return from && new URL(from).pathname === said((kept) => kept.getItem(WORD));
  };
  leavesWord();

  // The page may be seen before all of it has been read: what is to come isn't in it yet
  const isRead = new Promise((ready) => addEventListener('DOMContentLoaded', ready, { once: true }));

  // Left in the middle of it, it is whole. And one that was left and is seen again was kept by the browser for the way back
  let wasLeft = false;
  addEventListener('pageswap', () => {
    wasLeft = true;
    done();
  });
  const isWhole = () => wasLeft || location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';

  addEventListener('pagereveal', ({ viewTransition: over }) => {
    const isBreath = over && (asks || wasAsked());
    leavesWord();
    if (!isBreath) return;
    root.dataset.breathes = isWhole() ? 'whole' : '';
    // What comes in it is named so (styles/motion.css)
    const comes = () => document.getAnimations().filter(({ animationName }) => animationName?.startsWith('comes-'));
    const goesOver = () => document.getAnimations().some(({ effect }) => effect.pseudoElement === '::view-transition-group(film)');
    over.ready
      .then(() => {
        if (!root.dataset.breathes && !goesOver()) root.dataset.breathes = 'alone';
        return isRead;
      })
      .then(() => Promise.allSettled(comes().map((one) => one.finished)))
      .then(done, done);
  });
}
