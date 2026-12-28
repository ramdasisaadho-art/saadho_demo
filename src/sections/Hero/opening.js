/*
  How a page's hero begins. What is there is seen at once: the ground, the header, and the words, which
  come one after another (page-hero.css) as soon as their letters are there. The photograph takes no part in
  that: it comes up behind them by its light when the whole of it is there, never from the top down.
  Opening.astro writes this into the page itself, just after the hero, so it runs before the first paint, long
  before React. Without script nothing waits, and a photograph that is there already doesn't either.

  What is still waiting stands on <html>, data-opening="words scene facts", or place:
    words   the title's own face, briefly; with reduced motion they are simply there
    scene   the photograph
    facts   where the browser completes them (Satsang's: the next one's day), which says so by
            <script data-completed>
    place   the words and the facts both, where a fact completed may take another row and move the words over it:
            on a narrow screen, outside India, whose reader is told the time where they are
*/

{
  // The longest the words and the facts wait, so a slow line still sees them in good time
  const WORDS_MS = 600;
  const FACTS_MS = 1500;
  // Where the facts stand on more than one row (fact-strip.css), and India's time, in minutes from it to UTC
  const NARROW = '(max-width: 860px)';
  const INDIA = -330;

  const root = document.documentElement;
  const photo = document.querySelector('.hero__img');
  const title = document.querySelector('.hero__title');
  const waiting = new Set();
  const tell = () => (waiting.size ? (root.dataset.opening = [...waiting].join(' ')) : delete root.dataset.opening);
  const wait = (part, there, longest) => {
    waiting.add(part);
    const go = () => waiting.delete(part) && tell();
    there.then(go, go);
    if (longest) setTimeout(go, longest);
  };

  const isCompleted = 'completed' in document.currentScript.dataset;
  const completed = isCompleted && new Promise((ready) => title.closest('astro-island').addEventListener('astro:hydrate', ready, { once: true }));
  const mayMove = isCompleted && matchMedia(NARROW).matches && new Date().getTimezoneOffset() !== INDIA;

  // The title's own face, read from its style, so the typeface stays the CSS's choice. The first of its list alone: asked for
  // the whole list, the browser fetches the Hindi face too, and the title waits for it
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(title);
  const letters = document.fonts.load(`${fontStyle} ${fontWeight} ${fontSize} ${fontFamily.split(',')[0]}`, title.textContent);
  // React draws the completed facts a moment after it says it is there: only then does each stand in its row
  const placed = () => new Promise((ready) => new MutationObserver((_, seen) => { seen.disconnect(); ready(); })
    .observe(document.querySelector('.hero__strip'), { subtree: true, childList: true, characterData: true }));
  if (mayMove) wait('place', Promise.all([letters, placed()]), FACTS_MS);
  else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) wait('words', letters, WORDS_MS);

  if (photo && !photo.complete) wait('scene', photo.decode());
  if (completed && !mayMove) wait('facts', completed, FACTS_MS);
  tell();
}
