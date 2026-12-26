import { EverySubject } from './EverySubject.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (home) => (props) => <EverySubject home={home} {...props} />;

export default {
  title: 'Every subject',
  about: 'The row of beads turns into five places, and a place unfolds its lines. On paper the same in words, as in the pebble.',
  group: 'Finding a talk',
  uses: '/talks',
  tile: { width: 640, state: 'Mind and heart', on: 'painting' },
  on: ['night', 'paper'],
  states: {
    'at rest': {},
    opened: { isOpen: true },
    ...Object.fromEntries(PLACES.map((place) => [place, { isOpen: true, place }])),
    'Grief chosen': { chosen: 'grief' },
    'Habits chosen': { chosen: 'habits' },
  },
  ways: [['at rest', 'opened'], ['opened', 'at rest'], ['opened', 'Mind and heart'], ['Mind and heart', 'Everyday life'], ['Mind and heart', 'Grief chosen'], ['Mind and heart', 'Habits chosen']],
  versions: { beads: drawn('beads'), words: drawn('words') },
  wide: true,
};
