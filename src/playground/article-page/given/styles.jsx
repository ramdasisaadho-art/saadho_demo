import { lazy, Suspense, use, useLayoutEffect } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import '#components/rich-text.css';
import { articleOf } from './articleOf.js';

/** Each is fetched only where it is shown, so neither its CSS nor a mistake in it reaches another. */
const FILES = import.meta.glob('../styles/*/*.jsx');

/** styles/<name>/<Name>.jsx; other files beside it are its own parts. */
const isStyle = (path) => {
  const [folder, file] = path.split('/').slice(-2);
  return file.replace('.jsx', '').toLowerCase() === folder.replaceAll('-', '');
};

const drawn = (load) => {
  const Style = lazy(load);
  return ({ slug }) => (
    <Suspense>
      <Page key={slug} Style={Style} slug={slug} />
    </Suspense>
  );
};

/** The styles there are, as a piece's versions: { now: draw }. */
export const STYLES = Object.fromEntries(Object.entries(FILES).filter(([path]) => isStyle(path)).map(([path, load]) => [path.split('/').at(-2), drawn(load)]));

/** An article in a style, in the colours and with the marks of the articles' pages. */
function Page({ Style, slug }) {
  const given = use(articleOf(slug));
  const { theme, marks } = given.site;
  // Unless the address asks for another
  useLayoutEffect(() => {
    if (theme) document.documentElement.dataset.theme ??= theme;
  }, [theme]);
  return (
    <MarkSetContext.Provider value={marks}>
      <Style {...given} />
    </MarkSetContext.Provider>
  );
}
