import { parse } from 'yaml';
import page from '/content/site/talks.yaml?raw';

const words = parse(page);

/* Drafts, all in this one place. What was found, as a person would tell it. "Said", and never "he says": the seeker's
   question is often read out in the film, and then the words are the seeker's. */
export const DRAFTS = {
  // Before the words that were found, on a closed card
  asked: 'Asked:',
  saidAt: 'Said at {time}:',
  described: 'About:',
  on: 'Subject:',
  // What was found, without the words themselves
  once: 'Said at {time}',
  times: 'Said {n} times',
  // Over each thing that was found, on an open card
  parts: {
    title: 'Under the title',
    question: 'Asked in this talk',
    said: 'Said in the talk',
    description: 'What it is about',
    subject: 'Its subject',
  },
  saidTimes: 'Said {n} times in the talk',
  // The same, to choose between: a word each
  ways: { title: 'Title', question: 'Asked', said: 'Said', description: 'About', subject: 'Subject' },
  // Under the best few of many
  all: 'All {n} times',
  // On one of the moments
  play: 'Play from {time}',
  before: 'The one before',
  next: 'The next one',
  film: 'Film',
};

/** The page's words as the site has them, and `found.card`: the drafts. */
export const WORDS = { ...words, found: { ...words.found, card: DRAFTS } };
