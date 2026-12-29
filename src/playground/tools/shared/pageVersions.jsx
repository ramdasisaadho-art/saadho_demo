import { Suspense, use, useLayoutEffect } from 'react';
import { DEFAULT_MARK_SET, MarkSetContext } from '#components/icons/markSets.js';
import '#components/rich-text.css';

/*
  The designs of a whole page, as a piece's versions: what the Seva page and the Donate page both do.

    const FILES = import.meta.glob('../pages/*\/*.jsx');   // in the piece's own folder: the glob has to be written there
    export const PAGES = pageVersions(FILES, { order: ['field', 'river'], given: ({ list = 'roles' }) => ({ words, roles: ROLES[list] }) });

  files   the page files there are: pages/<name>/<Name>.jsx makes the version <name>; other files in its folder are its own parts
  order   the names that come first, in this order; any other after them, and `plain` last
  given   what a page is given, by the piece's state (its props): the page is `<Page {...given(state)} />`

  A page's file may also say `theme` and `marks` (the seva-page README): the colours, unless the address asks for another, and the set the brush marks are drawn with.
  Each page is fetched only where it is shown, so neither its CSS nor a mistake in it reaches another.
*/
export function pageVersions(files, { order = [], given }) {
  const rank = (name) => (name === 'plain' ? order.length + 1 : order.includes(name) ? order.indexOf(name) : order.length);
  return Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => isPage(path))
      .map(([path, load]) => [path.split('/').at(-2), drawn(load, given)])
      .sort(([a], [b]) => rank(a) - rank(b)),
  );
}

/** pages/<name>/<Name>.jsx; other files beside it are its own parts. */
const isPage = (path) => {
  const [folder, file] = path.split('/').slice(-2);
  return file.replace('.jsx', '').toLowerCase() === folder.replaceAll('-', '');
};

/** The module of a page, once for each: its component is the default export. */
const modules = new Map();
const moduleOf = (load) => {
  if (!modules.has(load)) modules.set(load, load());
  return modules.get(load);
};

const drawn = (load, given) => (state) => (
  <Suspense>
    <Wrapped load={load} props={given(state)} />
  </Suspense>
);

/** A page given what the piece says, in the colours and with the marks it names (the site's own where it names none). */
function Wrapped({ load, props }) {
  const { default: Page, theme, marks = DEFAULT_MARK_SET } = use(moduleOf(load));
  // Unless the address asks for another
  useLayoutEffect(() => {
    if (theme) document.documentElement.dataset.theme ??= theme;
  }, [theme]);
  return (
    <MarkSetContext.Provider value={marks}>
      <Page {...props} />
    </MarkSetContext.Provider>
  );
}
