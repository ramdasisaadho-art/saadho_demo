import { BoldWords } from './BoldWords.jsx';

const brushed = (brush) => ({ go, state, on, ...props }) => <BoldWords brush={brush} {...props} />;

export default {
  part: ['articles/page'],
  tab: 'Bold words',
  about: 'How the sentences that matter most stand out from the text around them.',
  names: {
    bold: 'Bold, as today',
    full: 'A stroke of ochre behind the words',
    half: 'Ochre under the lower half',
    dip: 'One dip of paint',
    clay: 'Pale clay, touched with gold',
    line: 'A thin brush line under them',
  },
  notes: {
    bold: 'Thicker, darker letters, as on the site now. To compare the others with.',
    full: 'The dry brush of our icons goes behind the whole sentence, line by line, and splinters where it leaves the paper. The letters are no thicker than the rest.',
    half: 'The same stroke, only as high as the lower half of the letters: the sentence seems to stand on it. Quieter than the full one.',
    dip: 'The brush is dipped once for each sentence: full of paint where it begins, and nearly dry where it ends. Look at the last words of a long one.',
    clay: 'The colour of our logo, very pale, with fine streaks of the icons’ gold where the brush went twice. Warmer, and closer to the headings and links.',
    line: 'Nothing lies behind the letters: only a thin stroke of clay with a little gold runs under them. The lightest of all.',
  },
  uses: {
    bold: '/articles/profound-life-lessons-i-learnt-from-the-ocean',
    full: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?bold=stroke',
    half: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?bold=half',
    dip: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?bold=dip',
    clay: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?bold=clay',
    line: '/study/articles/profound-life-lessons-i-learnt-from-the-ocean?bold=line',
  },
  plays: ['before', 'english'],
  on: ['paper', 'sand'],
  wide: true,
  tile: { state: 'english', width: 400 },
  states: { english: {}, hindi: { lang: 'hi' }, before: { laid: false } },
  ways: [['before', 'english']],
  versions: {
    bold: brushed(),
    full: brushed('full'),
    half: brushed('half'),
    dip: brushed('dip'),
    clay: brushed('clay'),
    line: brushed('line'),
  },
};
