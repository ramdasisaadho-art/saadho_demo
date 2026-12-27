/*
  Shows what only a visitor's machine or hand would: reduced motion as if it were asked for, and a
  component as if the pointer or the keyboard were on it. Both are written in the page's CSS as
  questions (a media query, :hover) that script can't answer, so the questions are rewritten where
  they stand, in the stylesheets the browser holds; and window.matchMedia answers with them.

  Loaded before any component, so that none asks before it is here.
*/
const MOTION = /\(\s*prefers-reduced-motion\s*(?::\s*(reduce|no-preference)\s*)?\)/g;
const ON_IT = /:(hover|active|focus-visible)(?![\w-])/g;

let isStill = false;
const asked = (query) => (isStill ? query.replace(MOTION, (_, wish) => (wish === 'no-preference' ? '(max-width: 0px)' : '(min-width: 0px)')) : query);
const asksOfMotion = (query) => query.includes('prefers-reduced-motion');

const written = new WeakMap(); // each media rule's own words
function rewrite(rules) {
  for (const rule of rules) {
    if (rule.media && asksOfMotion(written.get(rule) ?? rule.media.mediaText)) {
      if (!written.has(rule)) written.set(rule, rule.media.mediaText);
      const now = asked(written.get(rule));
      if (rule.media.mediaText !== now) rule.media.mediaText = now;
    }
    if (rule.selectorText?.match(ON_IT) && !rule.selectorText.includes('data-as')) {
      rule.selectorText = rule.selectorText.replace(ON_IT, (its, name) => `:is(${its}, [data-as~="${name}"])`);
    }
    if (rule.cssRules) rewrite(rule.cssRules);
  }
}

function rewriteAll() {
  for (const sheet of document.styleSheets) {
    try {
      rewrite(sheet.cssRules);
    } catch {
      // Another site's (the fonts): not ours to read
    }
  }
}

const real = window.matchMedia.bind(window);
const answers = new Set();
/** The widths script asks for, px, each the first at which the answer is another (changes.js). */
window.askedWidths = [];
const WIDTH = /\((min|max)-width:\s*([\d.]+)(px|r?em)\)/g;
window.matchMedia = (query) => {
  for (const [, end, n, unit] of query.matchAll(WIDTH)) window.askedWidths.push(Math.floor(n * (unit === 'px' ? 1 : 16)) + (end === 'max' ? 1 : 0));
  if (!asksOfMotion(query)) return real(query);
  const answer = Object.defineProperties(new EventTarget(), {
    media: { value: query },
    matches: { get: () => real(asked(query)).matches },
  });
  answers.add(answer);
  return answer;
};

/** Reduced motion as if it were set, or as the machine has it. */
export function showStill(on) {
  if (on === isStill) return;
  isStill = on;
  rewriteAll();
  answers.forEach((answer) => answer.dispatchEvent(new Event('change')));
}

/** Shows each thing to press in `room` as if it were under the pointer (`as`: 'hover', or several with a
    space between), and all it stands in, as a real pointer does; the keyboard's is on the thing alone. */
export function showAs(room, as) {
  room.querySelectorAll('[data-as]').forEach((el) => delete el.dataset.as);
  if (!as) return;
  const around = as.split(' ').filter((one) => one !== 'focus-visible').join(' ');
  for (const pressed of room.querySelectorAll('button, a, input, [tabindex]')) {
    for (let el = pressed.parentElement; around && el !== room; el = el.parentElement) el.dataset.as ??= around;
    pressed.dataset.as = as;
  }
}

rewriteAll();
// The components' own styles, as they come and as they are edited
new MutationObserver(rewriteAll).observe(document.head, { childList: true, subtree: true });
