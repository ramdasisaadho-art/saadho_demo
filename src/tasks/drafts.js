import { useSyncExternalStore } from 'react';
import { kept } from './kept.js';

/* Words that are being written and not sent yet, by the task they are for: { 'load-more': 'I would…' }; on the board by the card, whose key
   has a stroke in it: { 'talk/play-ring': { says, on: the version they are about } }. Kept in this browser. */
const KEY = 'saadho-tasks-drafts';
const all = kept(KEY);
const listeners = new Set();
const NONE = {};

const follow = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const tell = () => listeners.forEach((l) => l());

// Written in another window of the same browser: else the next letter here would put what was there before over it
window.addEventListener('storage', ({ key, newValue }) => {
  if (key !== KEY) return;
  all.write(JSON.parse(newValue));
  tell();
});

/** The words not sent yet, of every task. */
export const useDrafts = () => useSyncExternalStore(follow, () => all.read(NONE));

export function writeDraft(name, words) {
  const { [name]: _, ...others } = all.read(NONE);
  all.write(words ? { ...others, [name]: words } : others);
  tell();
}

/** Words that couldn't be sent, back where they were written, before what is there by now. */
export function giveBack(key, { says, on }) {
  const there = all.read(NONE)[key];
  writeDraft(key, { says: [says, there?.says].filter(Boolean).join('\n\n'), on: there?.on ?? on });
}

/** The name a new task's words are kept under: no file can be called this. */
export const NEW = 'new task';
