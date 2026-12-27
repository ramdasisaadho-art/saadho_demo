import { parse } from 'yaml';
import page from '/content/site/talks.yaml?raw';

const words = parse(page);

/* The page's own words for what was found are in content/site/talks.yaml, found.card. These are drafts, for the other
   versions alone. */
const DRAFTS = {
  // What was found, without the words themselves
  once: 'Said at {time}',
  times: 'Said {n} times',
  // The parts of an open card, to choose between: a word each
  ways: { title: 'Title', question: 'Asked', said: 'Said', description: 'About', subject: 'Subject' },
  // On one of the moments
  play: 'Play from {time}',
  before: 'The one before',
  next: 'The next one',
  film: 'Film',
};

/** The page's words as the site has them, and the drafts among them. */
export const WORDS = { ...words, found: { ...words.found, card: { ...words.found.card, ...DRAFTS } } };
