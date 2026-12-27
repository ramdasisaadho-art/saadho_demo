import { EverySubject } from './EverySubject.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (home) => (props) => <EverySubject home={home} {...props} />;

export default {
  part: ['talks/all-subjects'],
  tab: 'The five groups',
  names: {
    doors: 'A line for each, on the pill’s paper',
    row: 'Five beside each other',
    beside: 'In a column, subjects at its right',
    beads: 'On the sunset',
    words: 'Plain words on paper',
  },
  tile: { width: 860, state: 'Mind and heart', on: { doors: 'paper', row: 'paper', beside: 'paper', beads: 'night', words: 'paper' } },
  uses: { doors: '/talks', beads: '/talks', words: '/study/talks?find=line' },
  on: ['night', 'paper'],
  states: {
    'at rest': {},
    opened: { isOpen: true },
    ...Object.fromEntries(PLACES.map((place) => [place, { isOpen: true, place }])),
    'Grief chosen': { chosen: 'grief' },
    'Habits chosen': { chosen: 'habits' },
  },
  ways: [['Everyday life', 'The inner path'], ['at rest', 'opened'], ['opened', 'at rest'], ['opened', 'Mind and heart'], ['Mind and heart', 'Everyday life'], ['Mind and heart', 'Grief chosen'], ['Mind and heart', 'Habits chosen']],
  versions: { doors: drawn('doors'), row: drawn('row'), beside: drawn('beside'), beads: drawn('beads'), words: drawn('words') },
  wide: true,
};
