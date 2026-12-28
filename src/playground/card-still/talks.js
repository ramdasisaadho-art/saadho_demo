import { contextOf, talkNamed } from '../tools/shared/talks.js';

/** Real talks, each of them a trial for a card: the first beside its neighbours, then one with three questions (a state
    opens this one), one with none, one without a summary, one with fourteen, one with a title of three lines. */
export const TALKS = [
  'spiritual-path-making-job-feel-heavier',
  'kali-maa-ki-tasveer-ghar-mein',
  'how-fears-impact-our-expressions',
  'when-all-your-desires-disappear',
  'pursuit-of-happiness',
  'bhavnaon-ka-samudra-dubane-ki-firaak-mein',
].map(talkNamed);

/** What a page of talks gives its cards (TalksContext). A subject leads nowhere here, and the films are gone on with. */
export const CONTEXT = contextOf({ resume: true, href: (key) => `#${key}` });
