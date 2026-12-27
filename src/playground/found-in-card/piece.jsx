import { FindsCorner, FindsEvening, FindsPile, FindsThread } from './finds.jsx';
import { FoundStage } from './FoundStage.jsx';

const drawn = (Finds) => ({ asked, opened, only }) => <FoundStage Finds={Finds} asked={asked} opened={opened} only={only} />;

export default {
  part: ['talks/found'],
  tab: 'In the card',
  names: {
    corner: 'Film goes to the corner',
    thread: 'Finds on a thread below',
    evening: 'Film goes dark, finds on it',
    pile: 'Finds first, on slips of paper',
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
