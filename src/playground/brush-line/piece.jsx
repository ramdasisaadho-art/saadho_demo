import { BrushLine } from '#components/icons/BrushLine.jsx';

const under = (props) => ({ near, state, go }) => (
  <button type="button" className="t-statement-l" style={{ position: 'relative', '--near': near }} onClick={() => go(state === 'near' ? 'at rest' : 'near')}>
    Meditation
    <BrushLine {...props} />
  </button>
);

export default {
  part: ['every/brush-line'],
  tab: 'The line',
  names: { clay: 'In clay', ink: 'In the colour of its word' },
  uses: { clay: '/talks', ink: '/talks/the-mask-has-become-your-identity' },
  plays: ['at rest', 'near'],
  tile: { state: 'near' },
  on: ['paper', 'sand', 'night'],
  states: { 'at rest': { near: 0 }, near: { near: 1 } },
  ways: [['at rest', 'near'], ['near', 'at rest']],
  versions: { clay: under(), ink: under({ ink: true }) },
};
