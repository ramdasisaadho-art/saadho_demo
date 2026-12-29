import { IDEAS } from './given/ideas.jsx';

/* How an idea is built: README.md. Its folder in ideas/ makes it a version; here it has its name and its note */
export default {
  part: ['seva/sadhana'],
  tab: 'The whole part',
  names: {
    now: 'As it is on the site',
    glass: 'Written on misted glass',
    inside: 'What goes on inside',
    shadows: 'The shadows come along',
    brow: 'The mark on the forehead',
  },
  notes: {
    now: 'The part as it is on the page today, to compare the others with: a wide photograph, and on its foot a card that says one paragraph at a time. Press the arrow three times to read it all.',
    glass: 'Three friends hold each other, behind misted glass. On the mist three old patterns are written, as with a finger. Press one, and the mist clears where it stood; after the third you see them smile. Every word can be read without a press.',
    inside: 'Someone sits with closed eyes. As you read, the garden round them grows pale, and inside them you see the hands that serve food. With the last paragraph the garden is there again. Scroll slowly, and watch the hair and the shawl.',
    shadows: 'Five volunteers walk towards you at night, their arms full of blankets, and long shadows walk with them: the old patterns that come along. As you scroll, the ground grows lighter and the shadows fade, until the night has become our paper.',
    brow: 'Before one begins, a mark is made on the forehead. The photograph comes slowly nearer, until you see only the bowed head and the finger that touches it. The four paragraphs stand beside it, all at once: the quietest.',
  },
  uses: { now: '/seva' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  states: {
    page: {},
    alone: { alone: true },
  },
  versions: IDEAS,
};
