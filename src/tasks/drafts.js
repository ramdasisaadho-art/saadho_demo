import { useSyncExternalStore } from 'react';
import { kept } from './kept.js';

/* Words that are being written and not sent yet, by the task they are for: { 'load-more': 'I would…' }. Kept in this browser. */
const all = kept('saadho-tasks-drafts');
const listeners = new Set();
const NONE = {};

const follow = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The words not sent yet, of every task. */
export const useDrafts = () => useSyncExternalStore(follow, () => all.read(NONE));

export function writeDraft(name, words) {
  const { [name]: _, ...others } = all.read(NONE);
  all.write(words ? { ...others, [name]: words } : others);
  listeners.forEach((l) => l());
}

/** The name a new task's words are kept under: no file can be called this. */
export const NEW = 'new task';
