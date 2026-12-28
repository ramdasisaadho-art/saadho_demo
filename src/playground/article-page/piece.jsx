import { STYLES } from './given/styles.jsx';

/* How a style is added: README.md. Its folder in styles/ makes it a version; here it has its name and its note */
export default {
  part: ['articles/page'],
  tab: 'The whole page',
  names: {
    now: 'As it is on the site',
    plain: 'Only the words',
    book: 'A small book',
    sky: 'Land and sky',
  },
  notes: {
    now: 'The page one reads on today, to compare the others with. Scroll through it as on the site; under “More about it” are four other articles, two of them in Hindi.',
    plain: 'Nothing but the text in one column: a trial of the place itself. It goes when the real styles come.',
    book: 'A thin book lying on sand: short lines, no gaps between paragraphs, and a number with white round it before each chapter. Look at how quiet a long article becomes, and at the foot of the page, where it is signed as an old foreword is.',
    sky: 'One stands in the place first: the photo is as wide as the page, and the words come out of its mist. The path of text is narrow, with large quotations to rest at. Scroll to the end, where the same land comes up once more, pale and low.',
  },
  uses: { now: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  states: {
    ocean: { slug: 'profound-life-lessons-i-learnt-from-the-ocean' },
    vivekananda: { slug: 'swami-vivekananda-a-young-man-of-30-years-and-130-years-of-impact' },
    hindi: { slug: 'taming-the-monkey-mind-hindi' },
    'board-room': { slug: 'sri-anish-a-journey-from-the-board-room-to-the-himalayas-and-back' },
    verse: { slug: 'is-meditation-thoughtless-state' },
  },
  versions: STYLES,
};
