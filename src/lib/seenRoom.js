/** A keyboard on the screen takes at least this much of it, in px; the browser's own bars take less. */
const KEYBOARD = 120;

/**
 * What of the window can be seen over a phone's keyboard: { top, height, hasKeys }, in px. Without one, and in a page that is
 * pinched larger, that is all of it. Ask again as window.visualViewport tells of `resize` and `scroll`.
 */
export function seenRoom() {
  const { innerHeight, visualViewport: view } = window;
  if (view.scale > 1.01) return { top: 0, height: innerHeight, hasKeys: false };
  return { top: view.offsetTop, height: view.height, hasKeys: innerHeight - view.height > KEYBOARD };
}
