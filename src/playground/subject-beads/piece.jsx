import { BeadRow } from '#sections/Talks/find/BeadRow.jsx';

const NAMES = ['Fear', 'Anger', 'Loneliness', 'Love', 'Attachment', 'Grief'];
const REST = 'at rest';

/** The row by itself: lit is the name of a bead, or of a subject chosen from "Every subject". */
const row = (light) => ({ go, state, lit = null }) => (
  <div style={{ '--night': 'var(--night-painted)', '--gutter': '24px' }}>
    <BeadRow
      light={light}
      beads={NAMES.map((name) => ({ key: name, name, isLit: name === lit, link: { href: '#', 'aria-current': name === lit ? 'true' : undefined, onClick: (e) => (e.preventDefault(), go(`${name} lit`)) } }))}
      last={lit && !NAMES.includes(lit) ? lit : null}
      every="Every subject"
      takeOff="take off"
      onOpen={() => go('chosen from every subject')}
      onLetGo={(e) => (e.preventDefault(), go(REST))}
    />
  </div>
);

export default {
  title: 'Subjects as beads',
  about: 'Subjects on beads of dark glass, under the talks’ search. The one that is chosen is lit.',
  group: 'Finding a talk',
  size: 'first',
  uses: { dawn: ['/talks', '/study/talks?tags=beads'] },
  tile: { width: 790, state: 'Loneliness lit' },
  on: ['painting', 'night'],
  states: {
    [REST]: {},
    near: { as: 'hover' },
    pressed: { as: 'hover active' },
    'by keyboard': { as: 'focus-visible' },
    ...Object.fromEntries(NAMES.map((name) => [`${name} lit`, { lit: name }])),
    'lit, near': { lit: 'Loneliness', as: 'hover' },
    'lit, by keyboard': { lit: 'Loneliness', as: 'focus-visible' },
    'chosen from every subject': { lit: 'Suffering & Loss' },
    'a long name': { lit: 'Karma, Dharma & Death' },
  },
  ways: [[REST, 'Loneliness lit'], ['Loneliness lit', 'Love lit'], ['Fear lit', 'Grief lit'], ['Loneliness lit', REST], [REST, 'chosen from every subject'], ['chosen from every subject', REST]],
  wide: true,
  versions: { dawn: row('dawn'), ember: row('ember'), lamp: row('lamp') },
};
