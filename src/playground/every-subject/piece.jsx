import { EverySubject } from './EverySubject.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (home) => (props) => <EverySubject home={home} {...props} />;

export default {
  part: ['talks/all-subjects'],
  tab: 'The five groups',
  names: { doors: 'On the pill’s paper', glass: 'The search bar becomes the menu', words: 'Plain words on paper' },
  notes: {
    doors: 'The five groups in the middle of a small paper, each with a hint of what is in it. Press one and watch the paper get wider: the five go to the left, and what is in the one you pressed comes beside it.',
    glass: 'At the head of the talks’ page the search’s own dark glass grows down, and wider for the group you press. Watch its edge and its corners: it is one glass all the while, and the beads under it are back once it has gone.',
    words: 'No paper and no hints: five words in a row, and what is in one appears under them. The least room, but nothing says what a word holds until it is pressed.',
  },
  tile: { width: 860, state: 'Mind and heart', on: { doors: 'paper', glass: 'night', words: 'paper' } },
  uses: { doors: '/talks', glass: '/talks', words: '/study/talks?find=line' },
  on: ['night', 'paper'],
  states: {
    'at rest': {},
    opened: { isOpen: true },
    ...Object.fromEntries(PLACES.map((place) => [place, { isOpen: true, place }])),
    'Grief chosen': { chosen: 'grief' },
    'Habits chosen': { chosen: 'habits' },
  },
  ways: [['Everyday life', 'The inner path'], ['at rest', 'opened'], ['opened', 'at rest'], ['opened', 'Mind and heart'], ['Mind and heart', 'Everyday life'], ['Mind and heart', 'Grief chosen'], ['Mind and heart', 'Habits chosen']],
  versions: { doors: drawn('doors'), glass: drawn('glass'), words: drawn('words') },
  wide: true,
};
