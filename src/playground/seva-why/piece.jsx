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
    cloth: 'On the cloth',
  },
  notes: {
    now: 'The part as it is on the page today, to compare the others with: a wide photograph with a paragraph beside it, and under it a sentence by itself.',
    shore: 'The paper of the page turns into sky, and as you scroll you come down to the sea, where someone sits on the rocks. The words stand in the sky and on the shore. Watch the light move on the water.',
    letters: 'The last sentence fills the screen, and something alive shows through its letters. Then the letters swell and run together like water, until you see three friends in one embrace. Wait a moment, and watch the letters.',
    widens: 'One hand serves food; three friends hold each other; a whole circle gives into one fire. Each photograph is wider than the one above it, as a river is. Scroll slowly, and watch each one open out of the width of the last.',
    night: 'It is dark, and far off there is a lamp. Its light comes over the path, and five volunteers walk towards you, their arms full of blankets. Watch the light reach them, and then the words.',
    cloth: 'Hands reach into the page and serve food on a white cloth, and the cloth is the page itself: the words lie on it. Watch the steam over the pots.',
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
