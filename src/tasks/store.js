import { useSyncExternalStore } from 'react';
import { changed } from './changes.js';
import { giveBack } from './drafts.js';
import { kept } from './kept.js';
import { keepPicture, keptPicture, letPictureGo } from './keptPictures.js';
import { CHANGED } from './waits.js';

/*
  The tasks as the page shows them: what the files say (server/answer.js), and over it what was pressed and written here
  that hasn't reached them yet. That is kept in this browser until it has: the dev server is started anew often, and the page
  is loaded anew with it.
*/

const API = '/tasks/api';
/** How long to wait for a server that isn't there (ms). */
const AGAIN = 2000;

const unsent = kept('saadho-tasks-unsent');
const listeners = new Set();
let files = null;
let isAway = false;
let isSending = false;
let refused = null;
let asked = 0;
let told = 0;
let shown = null;
/** The names that new tasks were given, by the id of what made them. */
const names = {};

function tell() {
  const waiting = unsent.read([]);
  shown = {
    hasFolder: files?.hasFolder,
    // The tasks, or null until they are known
    tasks: files && waiting.reduce(changed, files.tasks),
    // The server isn't there just now
    isAway,
    // What was pressed or written and couldn't be done: { why, change, draft }
    refused,
  };
  listeners.forEach((l) => l());
}

/** The newest answer counts, whichever comes last. */
function take(answer, n) {
  if (n < told) return;
  told = n;
  files = answer;
}

async function ask(path, options) {
  const n = ++asked;
  const response = await fetch(`${API}/${path}`, options);
  const answer = await response.json();
  if (response.ok) take(answer, n);
  return { isOk: response.ok, status: response.status, answer };
}

async function load() {
  // What is being sent comes back with all the tasks
  if (isSending) return;
  try {
    await ask('all');
    isAway = false;
  } catch {
    isAway = true;
    setTimeout(load, AGAIN);
  }
  tell();
}

/** One change, as the server takes it: as JSON, or a picture as it is, with what it belongs to in the address. */
async function post(id, { picture, ...change }) {
  if (!picture) return ask('change', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change) });
  const body = await keptPicture(id);
  if (!body) return { answer: { wrong: 'The picture was lost on its way. Please add it once more.' } };
  return ask(`references?${new URLSearchParams({ ...change, ...picture })}`, { method: 'POST', headers: { 'Content-Type': body.type }, body });
}

/** Brings what is unsent to the files, one after the other. */
async function bring() {
  if (isSending) return;
  isSending = true;
  try {
    for (let next = unsent.read([])[0]; next; next = unsent.read([])[0]) {
      const { id, draft, ...change } = next;
      if (names[change.task]) change.task = names[change.task];
      const { isOk, status, answer } = await post(id, change);
      isAway = false;
      // Something went wrong there, and may not the next time
      if (status >= 500) throw new Error(answer.wrong);
      // What waits for a task that was new has its name from now on: the page may be loaded anew before that is sent
      unsent.write(unsent.read([]).filter((one) => one.id !== id).map((one) => (isOk && one.task === id ? { ...one, task: answer.name } : one)));
      if (change.picture) letPictureGo(id);
      if (isOk) names[id] = answer.name;
      else {
        refused = { why: answer.wrong, change, draft };
        if (draft && change.says) giveBack(draft, change);
      }
      tell();
    }
    isSending = false;
  } catch {
    isSending = false;
    isAway = true;
    setTimeout(bring, AGAIN);
    tell();
  }
}

/**
 * Makes a change (server/files.js, `change`): it is seen at once, and sent. Returns its id.
 * picture: { file, says } in the change, and the picture itself here (server/files.js, `refer`)
 * draft: where its words were written (drafts.js), to be there again if they are refused
 */
export function send(change, { picture, draft } = {}) {
  const id = `new-${Date.now().toString(36)}-${unsent.read([]).length}`;
  refused = null;
  if (picture) keepPicture(id, picture);
  unsent.write([...unsent.read([]), { id, ...(draft && { draft }), ...change }]);
  tell();
  bring();
  return id;
}

/** Takes a change back: one that hasn't left yet never leaves, for another `back` is sent. */
export function takeBack(id, back) {
  const waiting = unsent.read([]);
  const at = waiting.findIndex((one) => one.id === id);
  if (at < 0 || (at === 0 && isSending)) {
    send(back);
    return;
  }
  unsent.write(waiting.filter((one) => one.id !== id));
  letPictureGo(id);
  tell();
}

export function forgetRefused() {
  refused = null;
  tell();
}

function follow(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

tell();
load().then(bring);
import.meta.hot?.on(CHANGED, load);
// A page that slept (a phone's, a laptop's) may have missed what was said
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && load());

/** { hasFolder, tasks, isAway, refused } */
export const useTasks = () => useSyncExternalStore(follow, () => shown);
