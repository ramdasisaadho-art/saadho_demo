import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import wordsOfTalks from '/content/site/talks.yaml?raw';

/* Drafts: what the foot of the list says that content/site/talks.yaml has no words for yet. They would go there, under `foot` */
const FOOT = {
  // Over the name of what comes next, "October" or "2025"
  goOn: 'Go on',
  goOnTo: 'Go on to {time}',
  // How far one is: in a year, or in all
  inYear: '{n} of {all} from {year}',
  // How many a press brings, where it brings more than the month it names
  upTo: 'to {time}, {n} talks',
  coming: 'More are coming',
  // The switch, where they come by themselves
  bySelf: 'They come by themselves as you go down',
  notBySelf: 'Let them come by themselves',
  // Read aloud
  came: '{n} more talks, down to {time}',
  river: 'The talks through the years, newest first',
  seen: 'all on show',
  // The end: of all the talks, of a subject's, and the way back
  began: 'Here it began, in {time}',
  allOf: 'These are all {n}',
};

const own = parse(wordsOfTalks);
export const words = { ...own, foot: FOOT };

const { topics, tags } = parse(taxonomy);
const NAMES = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/** What a page of talks gives its cards (TalksContext). Nothing that this device remembers of the films is read or written here. */
export const CONTEXT = {
  words,
  features: { ...own.features, resume: false },
  subject: (key) => ({ key, name: NAMES.get(key) ?? key, link: { href: `/talks/on/${key}` } }),
};
