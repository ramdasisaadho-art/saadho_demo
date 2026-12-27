import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';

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

const own = parse(wordsOfTalks);
export const words = { ...own, foot: { ...own.foot, ...FOOT } };

const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/** What a page of talks gives its cards (TalksContext). Nothing that this device remembers of the films is read or written here. */
export const CONTEXT = {
  words,
  features: { ...own.features, resume: false },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: `/talks/on/${key}` } }),
};
