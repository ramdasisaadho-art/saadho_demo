import { ReadLeaf } from './ReadLeaf.jsx';
import { ReadMist } from './ReadMist.jsx';
import { ReadSky } from '#studies/talk/ReadSky.jsx';
import { ReadSun } from './ReadSun.jsx';
import { ReadTide } from './ReadTide.jsx';
import { StandIn } from './StandIn.jsx';

/** Where he is in the talk, in seconds: "So do not take your speech lightly", what is said after it, and one long sentence. */
const HERE = 572;
const NEXT = 575;
const LONG = 62;

const read = (Read) => ({ go, state, ...props }) => <StandIn Read={Read} {...props} />;

export default {
  title: 'Reading while the film plays',
  group: 'The talk’s page',
  picked: 'sky',
  uses: { sky: '/study/talks/the-mask-has-become-your-identity?read=sky' },
  about: 'Reading what is said in a talk, with its film, over the footer’s valley. Opened from the sentence under the film.',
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
  versions: { sky: read(ReadSky), sun: read(ReadSun), mist: read(ReadMist), leaf: read(ReadLeaf), tide: read(ReadTide) },
};
