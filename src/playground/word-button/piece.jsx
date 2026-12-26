import { PenIcon } from '#components/icons/PenIcon.jsx';
import { DuskTool } from '#studies/talk/DuskTool.jsx';

export default {
  title: 'Words to press',
  about: 'Words alone to press, with the brush’s line under them.',
  group: 'Buttons and marks',
  uses: '/study/talks/the-mask-has-become-your-identity?read=dusk',
  on: ['paper', 'sand'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'at rest']],
  versions: {
    words: ({ go, state, ...props }) => <DuskTool {...props}>Read on</DuskTool>,
    'with a sign': ({ go, state, ...props }) => <DuskTool icon={<PenIcon name="search" />} {...props}>Find in this talk</DuskTool>,
  },
};
