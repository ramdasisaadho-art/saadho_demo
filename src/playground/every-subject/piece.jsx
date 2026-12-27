import { EverySubject } from './EverySubject.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (home) => (props) => <EverySubject home={home} {...props} />;

export default {
  title: 'Every subject',
  about: 'Five places, each a door that says what is in it and unfolds its subjects: on paper out of the bar, on the night in the place of the beads.',
  group: 'Finding a talk',
  uses: { doors: '/talks', beads: '/talks', words: '/study/talks?find=line' },
  tile: { width: 860, state: 'Mind and heart', version: 'doors', on: 'paper' },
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
