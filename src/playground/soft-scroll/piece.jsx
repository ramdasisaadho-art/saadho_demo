import { SoftScroll } from '#components/SoftScroll.jsx';

const LINES = ['Words that move in a place too small for all of them.', 'They are whole, and fade where there is more.', 'A quiet line beside them says how much there is, and where one is.', 'Where all of them fit, nothing scrolls, and there is no line.'];

export default {
  part: ['every/soft-scroll'],
  tab: 'The box',
  names: { own: 'Fades at both ends' },
  notes: 'Where more words are than fit, they fade at the upper and lower end, and a thin line at the side shows how far one is. Scroll in it.',
  uses: '/talks',
  on: ['paper', 'sand'],
  states: { 'more than fits': { times: 4 }, 'all of it fits': { times: 1 } },
  draw: ({ times }) => (
    <div style={{ display: 'grid', width: '17rem', maxWidth: '100%', height: '13rem' }}>
      <SoftScroll label="Words that scroll">
        {Array.from({ length: times }, () => LINES).flat().map((line, i) => <p key={i} className="t-body-s" style={{ marginBottom: '0.8em' }}>{line}</p>)}
      </SoftScroll>
    </div>
  ),
};
