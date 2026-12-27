import { ReadLeaf } from './ReadLeaf.jsx';
import { ReadMist } from './ReadMist.jsx';
import { ReadSun } from './ReadSun.jsx';
import { ReadTide } from './ReadTide.jsx';
import { StandIn } from '../tools/shared/StandIn.jsx';

/** Where he is in the talk, in seconds: "So do not take your speech lightly", what is said after it, and one long sentence. */
const HERE = 572;
const NEXT = 575;
const LONG = 62;

const read = (Read) => ({ go, state, ...props }) => <StandIn Read={Read} {...props} />;

export default {
  part: ['talk/reading'],
  tab: 'The first ones',
  names: {
    sun: 'Film left, words right',
    mist: 'A list of lines in the mist',
    leaf: 'Two pages of a book',
    tide: 'Film large, one line under it',
  },
  notes: {
    sun: 'The film at the left, a list of lines at the right, and the play sign down in the sunrise. The later ones grew out of this.',
    mist: 'The film small above, and the words rise and go in mist under it. Look at how much of the valley is seen.',
    leaf: 'Two pages of a book: many words at once, and you turn the page. For one who wants to read more than watch.',
    tide: 'The film as large as it can be, and only the one line that is being said. For one who wants to watch more than read.',
  },
  uses: {},
  tile: { state: 'playing' },
  on: ['paper'],
  states: {
    'on the page': { second: HERE },
    playing: { isOpen: true, second: HERE, isPlaying: true },
    'the next sentence': { isOpen: true, second: NEXT, isPlaying: true },
    paused: { isOpen: true, second: HERE },
    near: { isOpen: true, second: HERE, isPlaying: true, near: true },
    'scrolled away': { isOpen: true, second: HERE, isPlaying: true, isAway: true },
    searching: { isOpen: true, second: HERE, isPlaying: true, find: 'love' },
    'in Hindi': { isOpen: true, second: HERE, isPlaying: true, language: 'hi' },
    'a long sentence': { isOpen: true, second: LONG, isPlaying: true, inWhole: true },
    'the end': { isOpen: true, isOver: true },
  },
  ways: [['on the page', 'playing'], ['playing', 'on the page'], ['playing', 'the next sentence'], ['playing', 'paused'], ['paused', 'playing']],
  screen: true,
  wide: 'page',
  versions: { sun: read(ReadSun), mist: read(ReadMist), leaf: read(ReadLeaf), tide: read(ReadTide) },
};
