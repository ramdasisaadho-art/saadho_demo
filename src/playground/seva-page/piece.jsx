import { PAGES } from './given/pages.jsx';

/* How a page is added: README.md. Its folder in pages/ makes it a version; here it has its name and its note */
export default {
  part: ['seva/page'],
  tab: 'The whole page',
  names: {
    plain: 'Everything, bare',
  },
  notes: {
    plain: 'Only to see that the ground holds: every word of the page, in order, then each open role, and a button to the form under it. Nothing is designed. Press “Read More and Apply” to open the form; the roles’ states are under “More about it”.',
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
