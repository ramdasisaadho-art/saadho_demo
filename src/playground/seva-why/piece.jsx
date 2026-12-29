import { IDEAS } from './given/ideas.jsx';

/* How an idea is built: README.md. Its folder in ideas/ makes it a version; here it has its name and its note */
export default {
  part: ['seva/why'],
  tab: 'The whole part',
  names: {
    now: 'As it is on the site',
    shore: 'Down to the sea',
    letters: 'The letters open',
    widens: 'Each photograph wider',
    night: 'By night, along the river',
  },
  notes: {
    now: 'The part as it is on the page today, to compare the others with: a wide photograph with a paragraph beside it, and under it a sentence by itself.',
    shore: 'The paper of the page turns into sky, and as you scroll you come down to the sea, where someone sits on the rocks. The words stand in the sky and on the shore. Watch the light move on the water.',
    letters: 'The last sentence fills the screen, and something alive shows through its letters. Wait a moment: water runs through them and washes them open, until you see three friends in one embrace.',
    widens: 'One hand serves, three friends hold each other, a circle gives into one fire: one river of photographs, growing wider. Scroll slowly, and watch its bank draw back.',
    night: 'The paper darkens into dusk, and far off a lamp comes on. Its light passes over five volunteers, their arms full of blankets, and over the words. Wait a moment, and watch the light reach them.',
  },
  uses: { now: '/seva' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800, state: 'alone' },
  states: {
    page: {},
    alone: { alone: true },
  },
  versions: IDEAS,
};
