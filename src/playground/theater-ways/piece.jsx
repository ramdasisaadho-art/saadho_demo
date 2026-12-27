import { once } from './once.jsx';
import { picture } from './picture.jsx';
import { said } from './said.jsx';
import { signs } from './signs.jsx';
import { valley } from './valley.jsx';
import { Ways } from './Ways.jsx';

/** The second of the talk from which it is watched here: he is in the middle of it. */
const AT = 94;

const by = (way) => (props) => <Ways way={way} {...props} />;

export default {
  part: ['talks/to-theater'],
  tab: 'Into the theater',
  about: 'Two ways to watch a talk: in its card, or in the theater, where his words run beside the video over the valley. The video here is a still that moves slowly, without sound: it stands for YouTube’s.',
  names: {
    signs: 'A second sign beside play',
    said: 'His words lead in',
    valley: 'The evening at its foot',
    picture: 'The picture leads in, the sign plays here',
    once: 'Said once, over the list',
  },
  notes: {
    signs:
      'This one was picked, and is on the site. Beside the play sign stands a second one, a screen with two lines of words under it. Go near and it says “Theater”; on the newest talk it says so always, on a phone only there. A press on the picture plays the video in its card, as today, and under it stands “Go on in the theater”: watch how the video itself goes over and never begins anew.',
    said:
      'The word “Theater” stands under each talk’s first lines, and the picture stays as it is. Play one in its card: what he is saying runs under it, sentence by sentence, and a press on it leads to the theater, where all of it runs.',
    valley:
      'Go near a picture and a strip of the evening valley comes up at its foot: “Watch in the theater”. The newest talk has it always. Watch the theater open out of that strip, already at dusk. On a phone the strip comes up on the talk in the middle of the screen, so it comes and goes as one scrolls.',
    picture:
      'The other way round: a press anywhere on the picture leads into the theater, and only the small play sign in its corner plays the video in its card. Nothing is added to the list. But nothing says it before a pointer is near, and on a phone nothing says it at all.',
    once:
      'Over the list one chooses, for all of them: “Videos play here” or “in the theater”. The cards stay as they are, and a press on a picture does what is chosen. Choose the theater while a video plays and it goes over at once. One has to have seen the line, and to remember what it says.',
  },
  uses: { signs: '/talks' },
  tile: { state: 'at rest', width: 1130, height: 900 },
  on: ['paper'],
  plays: ['at rest', 'in the theater'],
  states: {
    'at rest': {},
    near: { near: true },
    'read on': { isOpen: true },
    'playing here': { where: 'here', at: AT },
    'paused here': { where: 'here', at: AT, isHeld: true },
    'in the theater': { where: 'theater', at: AT },
    'newest, near': { whose: 'lead', near: true },
    'newest, read on': { whose: 'lead', isOpen: true },
    'newest, playing here': { whose: 'lead', where: 'here', at: AT },
    'newest, in the theater': { whose: 'lead', where: 'theater', at: AT },
  },
  ways: [
    ['at rest', 'playing here'],
    ['playing here', 'in the theater'],
    ['at rest', 'in the theater'],
    ['in the theater', 'playing here'],
    ['newest, playing here', 'newest, in the theater'],
  ],
  wide: 'page',
  screen: true,
  versions: { signs: by(signs), said: by(said), valley: by(valley), picture: by(picture), once: by(once) },
};
