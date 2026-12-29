import { Suspense, useEffect } from 'react';
import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { InPlace, NowAlone } from './InPlace.jsx';
import { PART } from './section.js';

/** Each idea is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../ideas/*/*.jsx');

/** In the page's colours, unless the address asks for others. */
function Dusk({ children }) {
  useEffect(() => {
    document.documentElement.dataset.theme ??= 'dusk';
  }, []);
  return <Suspense>{children}</Suspense>;
}

const ideas = pageVersions(FILES, { order: ['shore', 'letters', 'widens', 'night', 'cloth'], given: () => PART });

/** The part as it is on the site, and the ideas there are: ideas/<name>/<Name>.jsx makes the version <name>, and is given PART (section.js) as its props. On its page, or `alone`. */
export const IDEAS = {
  now: ({ alone }) => <Dusk>{alone ? <NowAlone /> : <InPlace />}</Dusk>,
  ...Object.fromEntries(Object.entries(ideas).map(([name, draw]) => [name, ({ alone }) => <Dusk>{alone ? <div className="page-part">{draw({})}</div> : <InPlace>{draw({})}</InPlace>}</Dusk>])),
};
