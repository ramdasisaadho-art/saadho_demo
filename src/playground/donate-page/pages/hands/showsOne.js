/** How soon the words of one are gone: when the next begin to come. */
const GOES = 2.15;

/**
 * Words that share one place, one at a time: those of the place `at` are there, and as it changes they go up a little and away, and the next come from below.
 * What is said of it in CSS: --shows (0 to 1) and --off, how far it is from its place (-1 above, 1 below).
 * els: an element for each, or several that come together
 */
export function showsOne(els, at) {
  els.forEach((one, i) => {
    const off = i - at;
    const shows = Math.min(1, Math.max(0, 1.12 - Math.abs(off) * GOES));
    for (const el of [one].flat()) {
      el.style.setProperty('--shows', shows.toFixed(3));
      el.style.setProperty('--off', (shows ? off : Math.sign(off)).toFixed(3));
    }
  });
}
