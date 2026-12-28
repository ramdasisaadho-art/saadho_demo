import { STYLES } from './given/styles.jsx';

/* How a style is added: README.md. Its folder in styles/ makes it a version; here it has its name and its note */
export default {
  part: ['articles/page'],
  tab: 'The whole page',
  names: {
    now: 'As it is on the site',
    plain: 'Only the words',
    letter: 'A letter',
    commentary: 'A verse, then its explanation',
  },
  notes: {
    now: 'The page one reads on today, to compare the others with. Scroll through it as on the site; under “More about it” are four other articles, two of them in Hindi.',
    plain: 'Nothing but the text in one column: a trial of the place itself. It goes when the real styles come.',
    letter: 'Someone wrote to you and had time: one narrow column with very open lines, on paler paper, and the photo laid in like a print. The day stands at the top right, the name at the bottom right. Read down to it: the brush draws its stroke slowly.',
    commentary: 'Two voices. A quotation stands large, wide and alone, closed by the two small upright strokes that end a verse in old manuscripts; what explains it is smaller, narrower and quieter. Watch how the page opens for each one and narrows again.',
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
