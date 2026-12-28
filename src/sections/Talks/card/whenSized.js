import { flushSync } from 'react-dom';

/* One observer for all the cards. What each has to know of its size is read for all of them first, and only then written: else
   every card that is written to has the page laid out anew for the next one that measures. */
const looks = new Map();
let watch;

function look(all) {
  const puts = [...new Set(all)].map((one) => one()).filter(Boolean);
  // Before this picture is shown, so a new card isn't seen without it
  if (puts.length) flushSync(() => puts.forEach((put) => put()));
}

function begin() {
  watch = new ResizeObserver((entries) => look(entries.flatMap(({ target }) => [...(looks.get(target) ?? [])])));
  // Letters that come later may leave the box they stand in as high as it was
  document.fonts.addEventListener('loadingdone', () => look([...looks.values()].flatMap((some) => [...some])));
}

/**
 * Asks read() as these parts are first laid out and whenever their size changes. It only measures, and returns what writes
 * down what it found, or nothing. Returns what stops it.
 */
export function whenSized(parts, read) {
  if (!watch) begin();
  parts.forEach((part) => {
    if (looks.has(part)) looks.get(part).add(read);
    else looks.set(part, new Set([read]));
    // Said again of one that is watched, it is told anew
    watch.unobserve(part);
    watch.observe(part);
  });
  return () =>
    parts.forEach((part) => {
      const some = looks.get(part);
      some.delete(read);
      if (some.size) return;
      looks.delete(part);
      watch.unobserve(part);
    });
}
