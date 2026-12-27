import { parse } from 'yaml';
import english from '/content/transcripts/the-mask-has-become-your-identity.yaml?raw';
import hindi from '/content/transcripts/the-mask-has-become-your-identity.hi.yaml?raw';
import own from '/content/talks/the-mask-has-become-your-identity.yaml?raw';
import page from '/content/site/talks.yaml?raw';
import dusk from '/assets/paintings/valley-at-dusk.webp?url';
import valley from '/assets/paintings/valley-by-day.webp?url';
import door from '/assets/paintings/valley-door.webp?url';
import { lengthToSeconds } from '#lib/talks/length.js';

/* A talk as its page has it, from its own files: its words in English and in Hindi. */

/** ["0:16 So all the life"] → [[16, "So all the life"]] */
const linesOf = (file) =>
  parse(file).lines.map((line) => {
    const end = line.indexOf(' ');
    return [lengthToSeconds(line.slice(0, end)) ?? 0, line.slice(end + 1)];
  });

const { title, length, summary, published } = parse(own);
export const talk = { id: 'the-mask-has-become-your-identity', title, summary, published, seconds: lengthToSeconds(length) };
export const said = { en: linesOf(english), hi: linesOf(hindi) };

const words = parse(page);
/** Drafts: the words these ways of reading need besides the page's own (`read` in content/site/talks.yaml). */
const drafts = {
  // Read aloud: the way he has come, as something to move along
  way: 'Where he is in the talk',
  // Read aloud: the pages before and after
  pageBefore: 'The page before',
  pageAfter: 'The page after',
};
export const painting = { src: valley };
export const pageWords = { ...words, skies: { valley: { painting, door: { src: door, width: 1440, height: 280 } }, dusk: { painting: { src: dusk }, night: words.daybreak.night } }, read: { ...words.read, ...drafts, playFrom: words.talk.playFrom, shareLine: words.sharing.line } };
