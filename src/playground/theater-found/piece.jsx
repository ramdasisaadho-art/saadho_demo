import { caption } from './caption.jsx';
import { pair } from './pair.jsx';
import { Results } from './Results.jsx';
import { sign } from './sign.jsx';
import { words } from './words.jsx';

/** Where a press on the card that a state is about has led. */
const LEADS = { here: 'playing here', theater: 'in the theater' };
const by = (way, near) => (props) => <Results way={way} near={near} {...props} />;

export default {
  part: ['talks/found', 'talks/to-theater'],
  tab: 'Into the theater',
  about: 'A result of a search is often a moment in a video, not only a video. Each version leads to that moment in the theater, where his words run beside the video and the word that was searched for is lit. Under a video that plays stands “Go on in the theater”, in all of them. The video here is a still that moves slowly, without sound: it stands for YouTube’s.',
  names: {
    sign: 'The small sign, as in the list',
    time: 'The sign says the time',
    words: 'His words are the way',
    pair: 'Play here, or in the theater',
    caption: 'His words on the picture',
  },
  notes: {
    sign:
      'Exactly what the list of talks has: a small sign beside play, and the first result says “Theater” by it. Nothing under the picture changes. Only the first says its name before one is near, and nothing on the sign tells that it leads to the moment that is quoted.',
    time:
      'This one was picked, and is on the site. The sign always says “Theater”, and where he said the word also when: “Theater 1:35”. So the line “Said at 1:35:” under the title can go, and there is less to read. Where it was only asked, or stands in the title, there is no time, and the video begins at the beginning, or where it was left. Open “Details”: each moment has the sign at its end.',
    words:
      'The picture stays as it is. His words have the sign and the time before them, and a press anywhere on them opens the theater at that line. “Details” keeps its own corner. Where the words aren’t his, “Theater” stands over them. Until one is near, nothing says that his words can be pressed.',
    pair:
      'Over his words stand two small ways to the same moment: the time plays it here in the card, “Theater” opens it there. The only one with which a moment is heard at once without opening “Details”. It is also the one with most to choose from.',
    caption:
      'What he said lies on the picture, as his words do in the theater, and a press on it leads there. Under the title only “Details” is left: the calmest there. But the picture is darker, and on a phone the shade reaches his face. A question that was asked stays under the title.',
  },
  picked: 'time',
  uses: { time: '/talks?q=bhakti' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { state: 'near', width: 960, height: 600 },
  plays: ['at rest', 'near'],
  states: {
    'at rest': { asked: 'bhakti', leads: LEADS },
    near: { asked: 'bhakti', isNear: true, leads: LEADS },
    'details open': { asked: 'bhakti', isOpen: true, leads: LEADS },
    'playing here': { asked: 'bhakti', where: 'here', leads: LEADS },
    'in the theater': { asked: 'bhakti', where: 'theater', leads: LEADS },
    'a question, near': { asked: 'bhakti', whose: 0, isNear: true },
    'a question, open': { asked: 'bhakti', whose: 0, isOpen: true },
    'a question, in the theater': { asked: 'bhakti', whose: 0, where: 'theater' },
    'said 29 times': { asked: 'क्रोध', whose: 0 },
    'said 29 times, open': { asked: 'क्रोध', whose: 0, isOpen: true },
    'long titles': { asked: 'anger', whose: 0 },
    'long titles, open': { asked: 'anger', whose: 0, isOpen: true },
  },
  ways: [
    ['at rest', 'near'],
    ['at rest', 'playing here'],
    ['playing here', 'in the theater'],
    ['at rest', 'in the theater'],
    ['details open', 'in the theater'],
    ['in the theater', 'playing here'],
    ['at rest', 'details open'],
  ],
  versions: {
    sign: by(sign, '.theater-sign'),
    // The site's own
    time: by(undefined, '.theater-sign'),
    words: by(words, '.his-words__way, .way-lead__theater'),
    pair: by(pair, '.way-lead__theater'),
    caption: by(caption, '.film-caption__way, .theater-sign'),
  },
};
