import { useSyncExternalStore } from 'react';
import { initialPerson } from '#lib/person.js';

/*
  The person's details as they have written them so far. Every form on a page shows the same ones,
  so who has filled in one finds the next already filled. Each form may be in an island of its own,
  so what they share is kept here, for as long as the page is open.
*/

let draft = null;
/* TODO(code, mid): a store for useSyncExternalStore, a Set of listeners with follow() and tell(), is made by hand in 13 files: sections/Talks/{useTalksPage.js, theater/step.js,
   theater/useTheater.jsx}, components/talks/kept.js, lib/preview.js, studies/{study.js, panelState.js}, playground/tools/{address.js, pieces.js}, board/Still.jsx, nav/ …
   One lib/store.js, makeStore({ events: ['popstate'] }) → { follow, tell }, does for them: some 80 lines less, and each listener is sure to be taken away. */
const listeners = new Set();

const follow = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Begun when a panel first asks for it, in the browser: it guesses the country from the reader's
// clock and language
const read = () => (draft ??= initialPerson());

function write(change) {
  draft = change(read());
  listeners.forEach((listener) => listener());
}

/** [person, change]: change takes a function, from the details as they are to what they become. */
export const usePersonDraft = () => [useSyncExternalStore(follow, read), write];
