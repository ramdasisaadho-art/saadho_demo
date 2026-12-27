import { AboutBook } from '#components/talks/about/AboutBook.jsx';
import { Large } from './AboutLarge.jsx';
import { Leaves } from './AboutLeaves.jsx';
import { PageStandIn } from './PageStandIn.jsx';

/** Where he is in the talk, in seconds: a sentence as long as most, one of a few words, and the longest of all. */
const HERE = 588;
const SHORT = 572;
const LONG = 527;

const under = (About) => ({ go, state, ...props }) => <PageStandIn About={About} {...props} />;

export default {
  part: ['talk/about'],
  tab: 'On a wide screen',
  names: { across: 'Title on one line, words under it', leaves: 'Two leaves, title at the left', large: 'Large words in the middle' },
  notes: {
    across: 'The title runs on one line, and what the talk is about stands small under it. The least height: the questions begin soon.',
    leaves: 'The title at the left, what it is about and the first question at the right, like an open book. The most is told at once.',
    large: 'What the talk is about comes first, large and in the middle, and the title is small under it. As the video plays, the words he says take that place.',
  },
  shows: '.talk-page__about',
  uses: { across: '/talks/the-mask-has-become-your-identity' },
  tile: { width: 1000, height: 1300 },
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
  versions: { across: under(AboutBook), leaves: under(Leaves), large: under(Large) },
};
