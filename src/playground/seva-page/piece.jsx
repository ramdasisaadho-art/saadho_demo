import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['seva/page'],
  tab: 'The whole page',
  names: {
    between: 'Between the words',
    among: 'One of many',
    passing: 'The words stay',
    field: 'In the field',
    river: 'The river',
    brush: 'By hand',
    walk: 'The walk',
    beside: 'Beside you',
    margin: 'The wide margin',
    plain: 'Everything, bare',
  },
  notes: {
    between: 'The page is set in large letters on our paper. The words move apart, and a photograph opens between them; among the roles, the lines move apart and a role opens. Watch how the words part, and open a role.',
    among: 'The first photograph fills the screen. As you scroll it steps back, and you see that it is one of many. Further down six people stand side by side: press one, and you see the whole scene they are in. Watch the first photograph step back, and press one of the six.',
    passing: 'Large photographs go by, one after another, while the words stand still on the screen. Where one photograph ends, the next words begin. Watch the words as a photograph leaves and the next comes.',
    field: 'Photographs lead the page, from three friends in green wheat. Each open role is a card that grows into a sheet of paper, with Apply always in view. Watch how the card opens, and how the form opens over the sheet.',
    river: 'The whole page is one sheet of painted paper, with a watercolour river running down it as one scrolls. The open roles are a quiet list whose lines open where they stand. Watch the river, and open two roles to compare them.',
    brush: 'The photographs are painted onto the paper in broad strokes of our brush, one after another. The chosen role stands beside the list, its requirements and Apply on one line. Watch the first photograph being painted, and turn from one role to another.',
    walk: 'The page opens in morning light, with our volunteers crossing a dry riverbed, and photographs of different sizes lead down to one plain list of roles, sorted by what you can offer. Watch the mist lift from the first photograph, and a role open in place of the list.',
    beside: 'One photograph always stays beside the words and changes softly as you read on; the open roles stand by where you are, at the ashram, in your city or at home. Watch the picture change as you come to the next part, and press a point to play the video from where it is spoken of.',
    margin: 'One calm column of words, as in a well-made book, with headings at the left and small photographs at the right; every role is told in full with its requirements beside it, so there is nothing to open (on a phone they unfold right before “Apply”). Watch the clay dot that goes along the list of roles with you.',
    plain: 'Only to see that the ground holds: every word of the page, in order, then each open role, and a button to the form under it. Nothing is designed. Press “Apply” under a role to open the form; the roles’ states are under “More about it”.',
  },
  uses: { among: '/seva' },
  on: ['paper'],
  wide: 'page',
  screen: true,
  tile: { width: 1130, height: 800 },
  states: {
    roles: { list: 'roles' },
    one: { list: 'one' },
    many: { list: 'many' },
  },
  versions: PAGES,
};
