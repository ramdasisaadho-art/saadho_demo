import { useSyncExternalStore } from 'react';

/**
 * What someone has written so far, and every form on the page that asks for the same shows. Each form may be in an
 * island of its own, so it is kept here, for as long as the page is open, and nowhere on the device.
 *
 * begin: what it is at first. Asked for when a panel first needs it, in the browser
 * Gives a hook, [draft, change]: change takes a function, from what is written to what it becomes.
 */
/* TODO(code, mid): a store for useSyncExternalStore, a Set of listeners with follow() and tell(), is made by hand in 13 files: sections/Talks/useTalksPage.js, components/talks/{kept.js,
   theater/step.js, theater/useTheater.jsx}, lib/preview.js, studies/{study.js, panelState.js}, playground/tools/{address.js, pieces.js}, board/Still.jsx, nav/{tabbar/trayDesign.js, useNavGives.js} …
   One lib/store.js, makeStore({ events: ['popstate'] }) → { follow, tell }, does for them: some 80 lines less, and each listener is sure to be taken away. */
export function draftOf(begin) {
  let draft = null;
  const listeners = new Set();
  const follow = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const read = () => (draft ??= begin());
  const write = (change) => {
    draft = change(read());
    listeners.forEach((listener) => listener());
  };
  return () => [useSyncExternalStore(follow, read), write];
}
