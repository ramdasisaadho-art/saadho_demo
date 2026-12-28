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
    margin: 'Names in the margin',
    marked: 'Marked by hand',
    walks: 'Short walks',
    letter: 'A letter',
    commentary: 'A verse, then its explanation',
  },
  notes: {
    now: 'The page one reads on today, to compare the others with. Scroll through it as on the site; under “More about it” are four other articles, two of them in Hindi.',
    plain: 'Nothing but the text in one column: a trial of the place itself. It goes when the real styles come.',
    book: 'A thin book lying on sand: short lines, no gaps between paragraphs, and a number with white round it before each chapter. Look at how quiet a long article becomes, and at the foot of the page, where it is signed as an old foreword is.',
    sky: 'One stands in the place first: the photo is as wide as the page, and the words come out of its mist. The path of text is narrow, with large quotations to rest at. Scroll to the end, where the same land comes up once more, pale and low.',
    margin: 'A quiet study book. The name of each lesson stands at the left, beside its text, so the two never run together. Scroll slowly: a name stays beside its lesson for as long as you read it. Quotations begin in the margin, and the last words are set as the last lesson. In a narrow window the names stand over their text.',
    marked: 'A printed page that someone read before you, and marked for you with a brush. What was bold has a pale stroke of ochre behind it, line by line, and a quotation is the same stroke, larger. Scroll slowly and watch the brush lay each one. Try reading only what is marked.',
    walks: 'You walk a little, rest, and walk on. There are no headings between the paragraphs: each part is known by its first words, in clay, and a stroke of the brush is the pause before the next. A quotation or a photo stands where such a stroke would. Watch the strokes being drawn as you come to them.',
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
