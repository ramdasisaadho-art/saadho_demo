import { contextOf, words as own } from '../tools/shared/talks.js';

/* Drafts: what the other feet say that content/site/talks.yaml has no words for, under `foot` */
const FOOT = {
  goOn: 'Go on',
  goOnTo: 'Go on to {time}',
  // How many a press brings, where it brings more than the month it names
  upTo: 'to {time}, {n} talks',
  // Read aloud
  river: 'The talks through the years, newest first',
  seen: 'all on show',
};

export const words = { ...own, foot: { ...own.foot, ...FOOT } };

export const CONTEXT = contextOf({ words });
