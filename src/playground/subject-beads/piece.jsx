import { Glow } from './Glow.jsx';

const NAMES = ['Fear', 'Anger', 'Loneliness', 'Love', 'Attachment', 'Grief'];
const REST = 'at rest';

/** The row by itself: lit is the name of a bead, or of a subject chosen from "Every subject". */
const row = (look) => ({ go, state, lit = null }) => (
  <div style={{ '--night': 'var(--night-painted)', '--gutter': '24px' }}>
    <Glow
      look={look}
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
  part: ['talks/subjects'],
  tab: 'Earlier ones',
  names: { dawn: 'Filled with dawn light', ember: 'Dark, with a gold rim', lamp: 'A flame and its glow' },
  notes: {
    dawn: 'The chosen one is filled with light from inside. Choose another and watch the light pass behind the row.',
    ember: 'It stays dark and only its rim is gold: quieter, but harder to find at a glance.',
    lamp: 'A small flame stands before the word, and its glow lies on the glass.',
  },
  tile: { width: 620, state: 'Loneliness lit' },
  about: 'Subjects on beads of dark glass, the chosen one filled with light: the talks’ page had the first, until its beads were strung on a thread.',
  uses: {},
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
