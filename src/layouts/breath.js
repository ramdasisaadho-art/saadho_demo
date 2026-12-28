/*
  Says on the page that comes whether it comes in a breath (breath.css): <html data-breathes>, for as long as it does, and "alone" where no
  picture goes over to it (components/talks/wayOver.js), so that its own comes too. It does where either of the two pages asks for it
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

  // Left in the middle of it, it is whole
  addEventListener('pageswap', done);

  addEventListener('pagereveal', ({ viewTransition: over }) => {
    const isBreath = over && (asks || wasAsked());
    leavesWord();
    if (!isBreath) return;
    root.dataset.breathes = '';
    // What comes in it is named so (styles/motion.css)
    const comes = () => document.getAnimations().filter(({ animationName }) => animationName?.startsWith('comes-'));
    const goesOver = () => document.getAnimations().some(({ effect }) => effect.pseudoElement === '::view-transition-group(film)');
    over.ready
      .then(() => {
        if (!goesOver()) root.dataset.breathes = 'alone';
        return isRead;
      })
      .then(() => Promise.allSettled(comes().map((one) => one.finished)))
      .then(done, done);
  });
}
