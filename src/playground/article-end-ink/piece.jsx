import { AsNow } from './AsNow.jsx';
import { InkEnd } from './InkEnd.jsx';
import { UnderText } from './UnderText.jsx';
import { closing, leaf, mountain, sun } from './paintings.js';

/** drawn: false before one has come to it; else it is painted as one does. */
const painted = (name, painting) => ({ drawn, lang }) => (
  <UnderText lang={lang}>{(given) => <InkEnd {...given} name={name} painting={painting} drawn={drawn} />}</UnderText>
);

export default {
  part: ['articles/end'],
  tab: 'Painted in ink',
  about: 'The last words of an article with one thing painted beside them, by a brush that has little ink on it.',
  names: {
    now: 'As it is on the site',
    closing: 'One long stroke closes the page',
    sun: 'A pale sun, painted in one turn',
    seal: 'A clay seal with a bilva leaf',
    mountain: 'A mountain in one stroke',
  },
  notes: {
    now: 'The page as it is today, to compare the others with: the blessing, a short stroke and the name.',
    closing: 'One broad stroke as wide as the text, and the blessing stands on it. Look at its right end, where the brush runs dry and the paper shows between its hairs.',
    sun: 'A large brush goes round once and leaves a low, pale sun. The blessing and the name are in it. Watch it go round: it is full at first and thin where it closes.',
    seal: 'As on an old scroll: the words, and after them a small seal pressed in clay. The leaf in it is the paper itself. Nothing is written in it.',
    mountain: 'The brush goes up and comes down again, and the mountain between is only the paper. The words stand at the mountain’s foot, with the sky over them left empty.',
  },
  plays: ['before', 'painted'],
  uses: { now: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
  on: ['paper'],
  wide: true,
  tile: { state: 'painted', width: 760 },
  states: { painted: {}, before: { drawn: false }, hindi: { lang: 'hi' } },
  ways: [['before', 'painted']],
  versions: {
    now: ({ drawn, lang }) => <UnderText lang={lang}>{(given) => <AsNow {...given} drawn={drawn} />}</UnderText>,
    closing: painted('closing', closing),
    sun: painted('sun', sun),
    seal: painted('seal', leaf),
    mountain: painted('mountain', mountain),
  },
};
