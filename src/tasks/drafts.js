import { useSyncExternalStore } from 'react';
import { stored } from '#lib/stored.js';

/* Words that are being written and not sent yet, by the task they are for: { 'load-more': 'I would…' }; on the board by the card, whose key
   has a stroke in it: { 'talk/play-ring': { says, on: the version they are about } }. Kept in this browser. */
const NONE = {};
const all = stored('saadho-tasks-drafts', (found) => found ?? NONE);

/** The words not sent yet, of every task. */
export const useDrafts = () => useSyncExternalStore(all.follow, all.read);

export function writeDraft(name, words) {
  const { [name]: _, ...others } = all.read();
  all.write(words ? { ...others, [name]: words } : others);
}

/** Words that couldn't be sent, back where they were written, before what is there by now. */
export function giveBack(key, { says, on }) {
  const there = all.read()[key];
  writeDraft(key, { says: [says, there?.says].filter(Boolean).join('\n\n'), on: there?.on ?? on });
}

/** The name a new task's words are kept under: no file can be called this. */
export const NEW = 'new task';
