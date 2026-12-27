import { waysOnRow } from '#components/talks/rows/useRowWay.jsx';
import { line } from './line.jsx';
import { pair } from './pair.jsx';
import { picture } from './picture.jsx';
import { Rows } from './Rows.jsx';
import { said } from './said.jsx';

/** The second of the talk from which it is watched here: he is in the middle of it. */
const AT = 94;

/** The site's own: nothing on a closed row, the second sign beside play on an open one. */
const signs = {
  name: 'signs',
  near: { open: '.theater-sign' },
  draw: (given) => waysOnRow(given, { to: () => ({ onClick: given.enter }), ref: given.way }),
};

const by = (version) => (props) => <Rows version={version} {...props} />;

export default {
  part: ['talk/after', 'talks/to-theater'],
  tab: 'Linked videos into the theater',
  about: 'The videos at the end of a talk’s page: how one goes from there into the theater. The video here is a still that moves slowly, without sound: it stands for YouTube’s.',
  names: {
    signs: 'As in the list: a second sign beside play',
    line: 'The word “Theater” in the small line',
    picture: 'The small picture leads there',
    pair: 'Two ways, said in words',
    said: 'His words lead there',
  },
  notes: {
    signs:
      'This one was picked, and is on the site. Exactly what the list of talks has. A closed row stays as it is. Open it, and beside play stands the second sign with its name, “Theater”. While the video plays, “Go on in the theater” takes the place of its length and month.',
    line:
      'The word “Theater” ends the small line under the title, on closed rows and on open ones, so one can go there without opening the row. As the video plays the same word becomes “Go on in the theater”. Nothing lies on the picture but play.',
    picture:
      'On a closed row the small picture has the sign and leads straight to the theater, and the words beside it open the row, as today. Watch the small picture grow. An open row is as in the list. Who presses the picture only to open the row is taken further than they meant.',
    pair:
      'Nothing lies on the picture. Under the title of an open row stand both ways in words: “Watch here” and “In the theater”. The easiest to understand, and one line more to read. As the video plays, “Go on in the theater” takes their place.',
    said:
      'Play the video in its row: what he is saying runs under it, sentence by sentence, as on a talk’s own page, and a press on it leads to the theater, where all of it runs. Before it plays, only the word “Theater” stands under the title of an open row. What the talk is about is not to be read while he speaks.',
  },
  tile: { state: 'open', width: 1024, height: 860 },
  picked: 'signs',
  uses: { signs: '/talks/the-mask-has-become-your-identity' },
  on: ['paper'],
  plays: ['closed', 'in the theater'],
  states: {
    closed: {},
    'closed, near': { isNear: true },
    open: { isOpen: true },
    'open, near': { isOpen: true, isNear: true },
    'playing here': { isOpen: true, where: 'here', at: AT },
    'paused here': { isOpen: true, where: 'here', at: AT, isHeld: true },
    'in the theater': { isOpen: true, where: 'theater', at: AT },
    'Hindi, open': { whose: 'hindi', isOpen: true },
    'Hindi, playing here': { whose: 'hindi', isOpen: true, where: 'here', at: AT },
    'dark picture, open': { whose: 'english', isOpen: true },
    'without words, open': { whose: 'unread', isOpen: true },
  },
  ways: [
    ['closed', 'open'],
    ['closed', 'in the theater'],
    ['open', 'in the theater'],
    ['open', 'playing here'],
    ['playing here', 'in the theater'],
    ['in the theater', 'playing here'],
  ],
  wide: 'page',
  screen: true,
  versions: { signs: by(signs), line: by(line), picture: by(picture), pair: by(pair), said: by(said) },
};
