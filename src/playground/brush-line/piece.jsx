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
  notes: {
    clay: 'The line is clay, so a word that is ink turns warm as one comes near. Watch it being drawn, from the left to the right.',
    ink: 'The line has the colour of its word, so it is quieter. It is for places where clay already means something else.',
  },
  uses: { clay: '/talks', ink: '/talks/the-mask-has-become-your-identity' },
  plays: ['at rest', 'near'],
  tile: { state: 'near' },
  on: ['paper', 'sand', 'night'],
  states: { 'at rest': { near: 0 }, near: { near: 1 } },
  ways: [['at rest', 'near'], ['near', 'at rest']],
  versions: { clay: under(), ink: under({ ink: true }) },
};
