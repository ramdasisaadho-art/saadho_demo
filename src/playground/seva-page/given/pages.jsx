import { Suspense, use, useLayoutEffect } from 'react';
import { DEFAULT_MARK_SET, MarkSetContext } from '#components/icons/markSets.js';
import '#components/rich-text.css';
import { applyTo } from './apply.js';
import { manyRoles, ONE_ROLE, ROLES } from './roles.js';
import { words } from './words.js';

/** Each is fetched only where it is shown, so neither its CSS nor a mistake in it reaches another. */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** pages/<name>/<Name>.jsx; other files beside it are its own parts. */
const isPage = (path) => {
  const [folder, file] = path.split('/').slice(-2);
  return file.replace('.jsx', '').toLowerCase() === folder.replaceAll('-', '');
};

/** What a page is given of the roles, by the state: `roles` nine, `one` the real one only, `many` forty. */
const ROLES_OF = { roles: ROLES, one: ONE_ROLE, many: manyRoles(40) };

/** The module of a page, once for each: its component is the default export; it may also say `theme` and `marks` (README.md). */
const modules = new Map();
const moduleOf = (load) => {
  if (!modules.has(load)) modules.set(load, load());
  return modules.get(load);
};

const drawn = (load) => ({ list = 'roles' }) => (
  <Suspense>
    <Wrapped load={load} roles={ROLES_OF[list]} />
  </Suspense>
);

/** The order they are shown in: these, then any other, and `plain` last. */
const ORDER = ['field', 'river', 'brush'];
const rank = (name) => (name === 'plain' ? ORDER.length + 1 : ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);

/** The pages there are, as a piece's versions: { plain: draw }. */
export const PAGES = Object.fromEntries(
  Object.entries(FILES)
    .filter(([path]) => isPage(path))
    .map(([path, load]) => [path.split('/').at(-2), drawn(load)])
    .sort(([a], [b]) => rank(a) - rank(b)),
);

/** A page given what README.md says, in the colours and with the marks it names (the site's own where it names none). */
function Wrapped({ load, roles }) {
  const { default: Page, theme, marks = DEFAULT_MARK_SET } = use(moduleOf(load));
  // Unless the address asks for another
  useLayoutEffect(() => {
    if (theme) document.documentElement.dataset.theme ??= theme;
  }, [theme]);
  return (
    <MarkSetContext.Provider value={marks}>
      <Page words={words} roles={roles} applyTo={applyTo} />
    </MarkSetContext.Provider>
  );
}
