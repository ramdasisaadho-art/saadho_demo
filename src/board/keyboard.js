/*
  Who has the keyboard: the page, or the one frame that was last pressed in or gone to by Tab. A component may ask for it as it comes or
  opens (a search field, a sheet), and several of them are alive here at once: what nobody pressed isn't given it.
*/

/** The window of whoever has it; null after Tab, until it is seen where that led. */
let holder = window;
/** What had it on the page itself. */
let had = null;

function giveBack() {
  // The frame that had it may be gone
  if (holder?.closed) holder = window;
  if (holder !== window) {
    holder.focus();
    return;
  }
  // From a frame, Safari's engine lets go only for the window itself
  window.focus();
  document.activeElement?.blur();
  had?.focus({ preventScroll: true });
}

function listenTo(win) {
  win.addEventListener('pointerdown', ({ isTrusted }) => {
    if (isTrusted) holder = win;
  }, true);
  win.addEventListener('keydown', ({ key, isTrusted }) => {
    if (isTrusted) holder = key === 'Tab' ? null : win;
  }, true);
  win.addEventListener('focusin', ({ target }) => {
    holder ??= win;
    if (win === window) had = target;
    else if (holder !== win) giveBack();
  });
}

/** Once, for the page and every frame of a component that comes into it. */
export function keepKeyboard() {
  listenTo(window);
  // Said before the component is drawn (playground/tools/Alone.jsx)
  window.addEventListener('playground:told', ({ detail }) => listenTo(detail.from));
}
