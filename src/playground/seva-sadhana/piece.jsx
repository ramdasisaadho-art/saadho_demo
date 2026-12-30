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
  },
  notes: {
    now: 'The part as it is on the page today, to compare the others with: a wide photograph, and on its foot a card that says one paragraph at a time. Press the arrow three times to read it all.',
    glass: 'Three friends hold each other, behind misted glass. On the mist three old patterns are written, as with a finger. Scroll slowly: the mist clears round one after another, then everywhere, and you see them smile. It clears once: when you scroll back up, all stays clear. There is nothing to press.',
    inside: 'Someone sits with closed eyes. As you read, the garden round them grows pale and a light rises in them, as from a lamp. With the last paragraph it goes out into the garden.',
    shadows: 'Five volunteers walk out of the night onto our paper, and their long shadows reach over the page, under the names of the old patterns. Scroll: the shadows draw back, and the paper is clear.',
  },
  uses: { now: '/seva', glass: '/study/seva?scenesheet=misted' },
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
