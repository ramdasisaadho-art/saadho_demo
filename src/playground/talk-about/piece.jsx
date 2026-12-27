import { AboutBook } from '#components/talks/about/AboutBook.jsx';
import { Across, Beside } from './AboutAcross.jsx';
import { Large } from './AboutLarge.jsx';
import { Leaves } from './AboutLeaves.jsx';
import { PageStandIn } from './PageStandIn.jsx';

/** Where he is in the talk, in seconds: a sentence as long as most, one of a few words, and the longest of all. */
const HERE = 588;
const SHORT = 572;
const LONG = 527;

const under = (About) => ({ go, state, ...props }) => <PageStandIn About={About} {...props} />;

export default {
  title: 'What a talk is about, on a wide screen',
  group: 'The talk’s page',
  uses: { book: '/talks/the-mask-has-become-your-identity' },
  about: 'What stands right under a talk’s film: its title and day, what it is about and, as he speaks, his words. The page’s own is book; the others are for windows from 700px.',
  tile: { version: 'across', width: 1000, height: 1000 },
  on: ['paper'],
  states: {
    'at rest': {},
    'he speaks': { second: HERE, isPlaying: true },
    'a short sentence': { second: SHORT, isPlaying: true },
    'a long sentence': { second: LONG, isPlaying: true },
    paused: { second: HERE, isOn: true },
    'half watched': { second: HERE },
    over: { isOver: true },
    reading: { second: HERE, isPlaying: true, reads: true },
    sharing: { shares: true },
    'a short title': { of: 'shortTitle' },
    'a long Hindi title': { of: 'longHindi' },
    'a long Hindi title, he speaks': { of: 'longHindi', second: 161, isPlaying: true },
    'a long summary': { of: 'longSummary' },
    'a long summary, he speaks': { of: 'longSummary', second: 29, isPlaying: true },
    'no summary': { of: 'noSummary' },
    'nothing to read': { of: 'nothingSaid' },
    'a title alone': { of: 'titleAlone' },
    'one subject': { of: 'oneSubject' },
    'three subjects': { of: 'threeSubjects' },
  },
  ways: [['at rest', 'he speaks'], ['he speaks', 'at rest'], ['he speaks', 'reading'], ['reading', 'he speaks'], ['at rest', 'sharing'], ['a long summary', 'a long summary, he speaks']],
  screen: true,
  wide: 'page',
  versions: { book: under(AboutBook), across: under(Across), leaves: under(Leaves), large: under(Large), beside: under(Beside) },
};
