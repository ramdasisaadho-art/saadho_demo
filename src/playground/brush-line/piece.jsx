import { BrushLine } from '#components/icons/BrushLine.jsx';

export default {
  title: 'Brush line under a word',
  about: 'The brush’s line under a word, drawn as one comes near.',
  group: 'Buttons and marks',
  uses: '/talks',
  on: ['paper', 'sand'],
  states: { 'at rest': { near: 0 }, near: { near: 1 } },
  ways: [['at rest', 'near'], ['near', 'at rest']],
  draw: ({ near, state, go }) => (
    <button type="button" className="t-statement-l" style={{ position: 'relative', '--near': near }} onClick={() => go(state === 'near' ? 'at rest' : 'near')}>
      Meditation
      <BrushLine />
    </button>
  ),
};
