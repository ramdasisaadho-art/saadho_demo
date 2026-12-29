/*
  What the studies call each thing that can be changed, in plain words and in the page's order. The names in the
  address (?card=opens) are the designs' own; one with no name here stands under its own.
*/

/** A page's sections, by kind. */
export const SECTIONS = {
  hero: 'Opening',
  satsanghero: 'Opening',
  amonghero: 'Opening',
  people: 'How it transforms',
  scenesheet: 'Photograph and sheet',
  ways: 'Three ways',
  roles: 'Open roles',
  prose: 'The invitation',
  flow: 'The night’s hours',
  verse: 'Verse',
  mantra: 'Mantra',
  list: 'What opens in you',
  steps: 'Evening steps',
  related: 'Preparation',
  process: 'Steps to join',
  gallery: 'Photographs',
  voices: 'Voices',
  schedule: 'Schedule',
  faq: 'Questions',
  closing: 'Closing words',
  articles: 'The articles',
};

/** Goes on past the head, where what stays at hand comes. */
const past = () => window.scrollTo({ top: window.scrollY + document.querySelector('[data-part="find"]').getBoundingClientRect().bottom + 80 });
/** Searches for a word, as its address would. */
const ask = (word) => {
  const url = new URL(window.location.href);
  url.searchParams.set('q', word);
  window.history.pushState({}, '', url);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0 });
};

/*
  The parts of a section that has several (?<part>=<design>): { group: { part: name, or { name, … } } }
    about   when it is there, or what of it changes, where its name can't say it
    of      it belongs to another part's design only: { find: 'daybreak' }
    show    [what is said on the button, what brings it on the page], where it isn't always there;
            goes: showing it only scrolls, so it is shown unasked
*/
const daybreak = { find: 'daybreak' };
export const PARTS = {
  talks: {
    'Top of the page': {
      find: { name: 'The whole head' },
      search: { name: 'Search field', about: 'At rest, and while typing in it.', of: daybreak },
      tags: { name: 'Subjects under it', of: daybreak },
    },
    'The list': {
      card: { name: 'Cards' },
      film: { name: 'From picture to video', about: 'Press “Theater” on a video, and watch its picture as it arrives.' },
      more: { name: 'Getting to older talks', about: 'At the list’s foot, or all along it.' },
    },
    'Once scrolled': {
      bar: { name: 'Bar at the top', show: ['Scroll past the head', past], goes: true },
    },
    'While searching': {
      found: { name: 'Search results', show: ['Search for “anger”', () => ask('anger')] },
    },
  },
  talk: {
    'This page': {
      about: { name: 'Title and what it is about', about: 'What stands under the video: before it plays, and while he speaks.' },
      read: { name: 'Reading what is said' },
      film: { name: 'From picture to video', about: 'Play the video in the theater, and watch its picture as it arrives.' },
      end: { name: 'When the video is over', about: 'It is seen once the video has been watched to its end.' },
      next: { name: 'After the talk' },
    },
  },
  article: {
    'The page': {
      head: { name: 'Head', about: 'The title, what stands round it, and the photo.' },
    },
    'The text': {
      letters: { name: 'Letters' },
      headings: { name: 'Small headings', about: 'Where an article has two kinds of headings, only the smaller ones run into their text, or stand in the margin; in the middle stand both.' },
      between: { name: 'Between the parts', about: 'After a quotation or a photo there is none: that is a pause already.' },
      start: { name: 'First paragraph' },
      bullets: { name: 'Bullet points', about: 'The mark beside each item in a list.' },
      numbers: { name: 'Numbered lists', about: 'The figures beside a sequence of steps or names.' },
      quote: { name: 'Quotations' },
      terms: { name: 'Words in single quotes', about: 'Short words and phrases in single quotation marks, in the text and in large quotations.' },
      bold: { name: 'Bold words' },
      underline: { name: 'Underline', about: 'Under words the text has in slanted letters, and under links. Many articles have none.' },
    },
    'After the text': {
      end: { name: 'How it ends', about: 'The blessing, the name, and what stands round them.' },
    },
  },
};
