import { BrushStrokes } from './BrushStrokes.jsx';

const strokes = (which, words) => ({ go, state, on, ...props }) => (
  <BrushStrokes {...which} {...props}>
    {words && <p className="t-statement-l">The difference is just in the form, in the external appearances.</p>}
  </BrushStrokes>
);

export default {
  part: ['every/brush-line'],
  tab: 'Two strokes',
  about: 'Two broad strokes in the logo’s clay. They were tried round a quotation, and are kept for another place.',
  names: { pair: 'Two strokes, with words between', opens: 'The one from the left', closes: 'The one from the right' },
  notes: {
    pair: 'One stroke opens from the left, and the other closes from the right. Watch the second begin while the first is running dry.',
    opens: 'It rises a little and comes down again, with a touch of gold near its beginning. The hairs part where the paint runs out.',
    closes: 'The same movement from the other side: it begins at the right and thins towards the left.',
  },
  plays: ['before', 'painted'],
  tile: { state: 'painted', width: 520 },
  on: ['paper', 'sand'],
  wide: true,
  states: { painted: {}, before: { drawn: false } },
  ways: [['before', 'painted']],
  versions: {
    pair: strokes({}, true),
    opens: strokes({ closes: false }),
    closes: strokes({ opens: false }),
  },
};
