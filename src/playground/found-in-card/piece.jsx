import { FindsCorner, FindsEvening, FindsPile, FindsThread } from './finds.jsx';
import { FoundStage } from './FoundStage.jsx';

const drawn = (Finds) => ({ asked, opened, only }) => <FoundStage Finds={Finds} asked={asked} opened={opened} only={only} />;

export default {
  part: ['talks/found'],
  tab: 'In the card',
  names: {
    corner: 'Video goes to the corner',
    thread: 'Finds on a thread below',
    evening: 'Video goes dark, finds on it',
    pile: 'Finds first, on slips of paper',
  },
  notes: {
    corner: 'The video goes small into the corner, and the places where the word is said take its room. The card keeps its height, so nothing round it moves.',
    thread: 'The video stays as it is, and the places hang on a thread under it, one below the other. Easy to follow, and the longest of the four.',
    evening: 'The video goes dark over the whole card, and what was found stands on it as light. The card keeps its size: nothing round it moves.',
    pile: 'The words come first, large, on a leaf of paper; the video is small under them. Watch the other leaves slide out from beneath.',
  },
  shows: '.found-films__list > :nth-child(2)',
  tile: { state: 'bakti, opened' },
  uses: { corner: '/study/talks?found=corner' },
  on: ['paper', 'sand'],
  states: {
    bakti: { asked: 'bakti' },
    'bakti, opened': { asked: 'bakti', opened: 1 },
    'a question, opened': { asked: 'bakti', opened: 0 },
    anger: { asked: 'anger' },
    'anger, everything, opened': { asked: 'anger', opened: 0 },
    'क्रोध, 29 times': { asked: 'क्रोध' },
    'क्रोध, opened': { asked: 'क्रोध', opened: 0 },
    'one found': { asked: 'inner enemies' },
    'one found, opened': { asked: 'inner enemies', opened: 0 },
    'near, a few': { asked: 'bakti', only: 2, as: 'hover' },
  },
  ways: [['bakti', 'bakti, opened'], ['bakti, opened', 'bakti'], ['क्रोध, 29 times', 'क्रोध, opened']],
  wide: 'page',
  versions: { corner: drawn(FindsCorner), thread: drawn(FindsThread), evening: drawn(FindsEvening), pile: drawn(FindsPile) },
};
