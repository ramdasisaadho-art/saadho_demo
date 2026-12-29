import { Suspense, useEffect } from 'react';
import { SceneSheet } from '#sections/SceneSheet/SceneSheet.jsx';
import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { InPlace } from './InPlace.jsx';
import { SECTION } from './section.js';

/** Each idea is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../ideas/*/*.jsx');

/** The section on its page, between its neighbours, or `alone`; in the page's colours, unless the address asks for others. */
function Placed({ alone, children }) {
  useEffect(() => {
    document.documentElement.dataset.theme ??= 'dusk';
  }, []);
  return <Suspense>{alone ? <div className="page-part">{children}</div> : <InPlace>{children}</InPlace>}</Suspense>;
}

/** The section as it is on the site, and the ideas there are: ideas/<name>/<Name>.jsx makes the version <name>, and is given SECTION (section.js) as its props. */
export const IDEAS = Object.fromEntries(
  Object.entries({
    now: () => <SceneSheet {...SECTION} earlier="Previous" later="Next" />,
    ...pageVersions(FILES, { order: ['glass', 'inside', 'shadows', 'brow'], given: () => SECTION }),
  }).map(([name, draw]) => [name, ({ alone }) => <Placed alone={alone}>{draw({})}</Placed>]),
);
