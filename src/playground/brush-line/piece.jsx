import { BrushLine } from '#components/icons/BrushLine.jsx';

export default {
  part: ['every/brush-line'],
  tab: 'The line',
  names: { own: 'Clay, one stroke' },
  uses: '/talks',
  plays: ['at rest', 'near'],
  tile: { state: 'near' },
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
