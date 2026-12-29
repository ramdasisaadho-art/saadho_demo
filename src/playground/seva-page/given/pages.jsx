import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { applyTo } from './apply.js';
import { manyRoles, ONE_ROLE, ROLES } from './roles.js';
import { words } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** What a page is given of the roles, by the state: `roles` nine, `one` the real one only, `many` forty. */
const ROLES_OF = { roles: ROLES, one: ONE_ROLE, many: manyRoles(40) };

/** The pages there are, as a piece's versions: { plain: draw }. Those named come first, then any other, and `plain` last. */
export const PAGES = pageVersions(FILES, {
  order: ['between', 'among', 'passing', 'field', 'river', 'brush'],
  given: ({ list = 'roles' }) => ({ words, roles: ROLES_OF[list], applyTo }),
});
