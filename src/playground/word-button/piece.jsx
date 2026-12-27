import { PenIcon } from '#components/icons/PenIcon.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';

export default {
  title: 'Words to press',
  about: 'Words alone to press, with the brush’s line under them.',
  group: 'The talk’s page',
  uses: '/talks/the-mask-has-become-your-identity',
  on: ['paper', 'sand'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'at rest']],
  versions: {
    words: ({ go, state, ...props }) => <WordButton {...props}>Read on</WordButton>,
    'with a sign': ({ go, state, ...props }) => <WordButton icon={<PenIcon name="search" />} {...props}>Find in this talk</WordButton>,
  },
};
