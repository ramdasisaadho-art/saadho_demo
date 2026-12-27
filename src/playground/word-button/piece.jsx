import { PenIcon } from '#components/icons/PenIcon.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';

export default {
  part: ['every/word-button'],
  tab: 'Its two kinds',
  names: { words: 'Words alone', 'with a sign': 'With a sign before them' },
  notes: {
    words: 'Only words, for a small thing to do. Go near: a brush line is drawn under them.',
    'with a sign': 'The sign says what kind of thing it does before the words are read. The same line comes under it.',
  },
  uses: '/talks/the-mask-has-become-your-identity',
  on: ['paper', 'sand'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' }, 'what it opens is open': { 'aria-expanded': true } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'at rest']],
  versions: {
    words: ({ go, state, ...props }) => <WordButton {...props}>Read on</WordButton>,
    'with a sign': ({ go, state, ...props }) => <WordButton icon={<PenIcon name="search" />} {...props}>Find in this talk</WordButton>,
  },
};
