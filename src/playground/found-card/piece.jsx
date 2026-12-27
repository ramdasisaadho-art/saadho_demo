import { CardBeads } from './CardBeads.jsx';
import { CardLeaf } from '#sections/Talks/found/CardLeaf.jsx';
import { CardOver } from './CardOver.jsx';
import { CardRow } from './CardRow.jsx';
import { CardWays } from './CardWays.jsx';
import { FoundStage } from './FoundStage.jsx';

const drawn = (Card, how) => ({ asked, opened, only }) => <FoundStage Card={Card} asked={asked} opened={opened} only={only} {...how} />;

export default {
  title: 'A talk that was found',
  about: 'The words a search found, and at a press on “Details” each thing that was found, clearly apart.',
  group: 'Search results',
  uses: { leaf: '/talks?q=anger' },
  size: 'first',
  tile: { ends: '.found-films__list > :nth-child(2)' },
  on: ['paper', 'sand'],
  states: {
    fear: { asked: 'fear' },
    'fear, open': { asked: 'fear', opened: 0 },
    'near, a few': { asked: 'fear', only: [0, 1], as: 'hover' },
    'anger, everywhere at once': { asked: 'anger' },
    'anger, open': { asked: 'anger', opened: 0 },
    'only in the title': { asked: 'quitting' },
    'only in the title, open': { asked: 'quitting', opened: 0 },
    'only the subject, a long title': { asked: 'kundalini' },
    'only the subject, open': { asked: 'kundalini', opened: 0 },
    'said once, open': { asked: 'kundalini', opened: 5 },
    'क्रोध, 29 times': { asked: 'क्रोध' },
    'क्रोध, open': { asked: 'क्रोध', opened: 0 },
    'two words, one talk': { asked: 'ego death' },
    'two words, open': { asked: 'ego death', opened: 0 },
  },
  ways: [['fear', 'fear, open'], ['fear, open', 'fear'], ['क्रोध, 29 times', 'क्रोध, open']],
  wide: 'page',
  versions: {
    leaf: drawn(CardLeaf, { even: true }),
    row: drawn(CardRow, { even: true, className: 'finds-row' }),
    ways: drawn(CardWays, { flows: true, className: 'finds-ways' }),
    beads: drawn(CardBeads, { flows: true }),
    over: drawn(CardOver, { even: true }),
  },
};
