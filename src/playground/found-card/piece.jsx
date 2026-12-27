import { CardBeads } from './CardBeads.jsx';
import { CardLeaf } from '#sections/Talks/found/CardLeaf.jsx';
import { CardOver } from './CardOver.jsx';
import { CardRow } from './CardRow.jsx';
import { CardWays } from './CardWays.jsx';
import { FoundStage } from './FoundStage.jsx';

const drawn = (Card, how) => ({ asked, opened, only }) => <FoundStage Card={Card} asked={asked} opened={opened} only={only} {...how} />;

export default {
  part: ['talks/found'],
  tab: 'With “Details”',
  names: {
    leaf: 'Video shrinks, words in its place',
    row: 'A sheet under the whole row',
    ways: 'Tabs: about, said, subject',
    beads: 'Moments along the video',
    over: 'Words on the darkened video',
  },
  notes: {
    leaf: 'The video shrinks into the corner, and every place where the word is said stands where it was. The card keeps its size, so its neighbours don’t move.',
    row: 'A sheet opens under all the videos of the row, as wide as the page. The most room for words; look whether its small corner is enough to say which video it is of.',
    ways: 'What was found is sorted: what it is about, what is said, its subject, one at a time. Tidy, but you see only one kind until you press another.',
    beads: 'Points of light along the video show where in the talk the word is said. Press one and read it; watch the light glide to the next.',
    over: 'The video goes dark and the words stand on it, large, one at a time. Nothing else moves, but you go through them with the arrows.',
  },
  shows: {
    leaf: '.found-films__list > :nth-child(1)',
    row: '.found-films__list > :nth-child(-n + 3)',
    ways: '.found-films__list > :nth-child(1)',
    beads: '.found-films__list > :nth-child(1)',
    over: '.found-films__list > :nth-child(1)',
  },
  tile: { state: 'fear, open' },
  uses: { leaf: '/talks?q=anger' },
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
