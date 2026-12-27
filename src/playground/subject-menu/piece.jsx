import { MenuOnPaper } from './MenuOnPaper.jsx';

const PLACES = ['Everyday life', 'Mind and heart', 'Life’s questions', 'The inner path', 'Awakening'];
const drawn = (way) => (props) => <MenuOnPaper way={way} {...props} />;

export default {
  part: ['talks/all-subjects'],
  tab: 'As a book’s index',
  names: {
    index: 'Lines, topics left, subjects right',
    brush: 'A brush line holds the open one',
    columns: 'Topics beside each other',
    first: 'Topics first, subjects under the hand',
    alone: 'The others step back',
  },
  notes: {
    index: 'Like the index of a book: the topic at the left, its subjects after it on the same line. The eye goes straight down.',
    brush: 'The same, moved in a little, with a brush line at its side that holds together what is open.',
    columns: 'The topics stand beside each other with their subjects below. Everything is seen at once, but the eye has to go up and down four times.',
    first: 'Only the topics at first; rest on one and its subjects come beside it. The least to read, and it needs one step more.',
    alone: 'The one that is open becomes larger, and the others grow pale and lose their hints. Watch how the rest steps back.',
  },
  shows: '.on-paper',
  uses: { index: '/talks' },
  tile: { width: 860, state: 'Everyday life', on: 'paper' },
  on: ['paper', 'night'],
  states: {
    'at rest': {},
    ...Object.fromEntries(PLACES.map((place) => [place, { place }])),
    'Grief chosen': { place: 'Mind and heart', chosen: 'grief' },
  },
  ways: [['at rest', 'Everyday life'], ['Everyday life', 'at rest'], ['Everyday life', 'The inner path'], ['The inner path', 'Everyday life'], ['Everyday life', 'Mind and heart'], ['at rest', 'Awakening']],
  versions: { index: drawn('index'), brush: drawn('brush'), columns: drawn('columns'), first: drawn('first'), alone: drawn('alone') },
  wide: true,
};
