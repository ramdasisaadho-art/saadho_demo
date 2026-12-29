import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['seva/page'],
  tab: 'The whole page',
  names: {
    field: 'In the field',
    river: 'The river',
    brush: 'By hand',
    plain: 'Everything, bare',
  },
  notes: {
    field: 'Photographs lead the page, from three friends in green wheat. Each open role is a card that grows into a sheet of paper, with Apply always in view. Watch how the card opens, and how the form opens over the sheet.',
    river: 'The whole page is one sheet of painted paper, with a watercolour river running down it as one scrolls. The open roles are a quiet list whose lines open where they stand. Watch the river, and open two roles to compare them.',
    brush: 'The photographs are painted onto the paper in broad strokes of our brush, one after another. The chosen role stands beside the list, its requirements and Apply on one line. Watch the first photograph being painted, and turn from one role to another.',
    plain: 'Only to see that the ground holds: every word of the page, in order, then each open role, and a button to the form under it. Nothing is designed. Press “Apply” under a role to open the form; the roles’ states are under “More about it”.',
  },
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
