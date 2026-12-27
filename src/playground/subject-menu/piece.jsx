import { MenuOnPaper } from './MenuOnPaper.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (way) => (props) => <MenuOnPaper way={way} {...props} />;

export default {
  title: 'The subjects’ menu',
  about: 'Five places, each a line that unfolds to its topics and their subjects: five ways to lay that out and to move it, beside the site’s own of today.',
  group: 'Finding a talk',
  tile: { width: 860, state: 'Everyday life', version: 'index', on: 'paper' },
  on: ['paper', 'night'],
  states: {
    'at rest': {},
    ...Object.fromEntries(PLACES.map((place) => [place, { place }])),
    'Grief chosen': { place: 'Mind and heart', chosen: 'grief' },
  },
  ways: [['at rest', 'Everyday life'], ['Everyday life', 'at rest'], ['Everyday life', 'The inner path'], ['The inner path', 'Everyday life'], ['Everyday life', 'Mind and heart'], ['at rest', 'Awakening']],
  versions: { today: drawn('today'), index: drawn('index'), brush: drawn('brush'), columns: drawn('columns'), first: drawn('first'), alone: drawn('alone') },
  wide: true,
};
