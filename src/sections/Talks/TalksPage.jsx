import { useEffect } from 'react';
import { FilmComes } from '#components/talks/Film.jsx';
import { placeIn, useKept } from '#components/talks/kept.js';
import { TalkStill, stillOf } from '#components/talks/TalkStill.jsx';
import { prepareTheater } from '#components/talks/theater/useTheater.jsx';
import { watchTheWayOver } from '#components/talks/wayOver.js';
import { fetched } from '#lib/fetched.js';
import { island } from '#lib/island.jsx';
import { ListPage } from '#sections/parts/list/ListPage.jsx';
import { CardsDetails } from './CardsDetails.jsx';
import { FindsLeaf } from './found/FindsLeaf.jsx';
import { GoOn } from './GoOn.jsx';
import { useAllTalks, useTexts } from './useTalksData.js';

/**
 * The talks: a page that is a list (parts/list/ListPage.jsx), and what is only a talk's: they are fetched as the page wakes, this device
 * keeps some and knows which was left part way, and the search hears what is said in them.
 * Its designs are ListPage's, and Comes (FilmComes, components/talks/Film.jsx); the rest is the content (talks.js).
 */
export function TalksPage({ Cards = CardsDetails, Finds = FindsLeaf, Comes = null, ...content }) {
  const talks = useAllTalks();
  const saved = useKept((kept) => kept.saved);
  const last = useLast(talks);
  useEffect(watchTheWayOver, []);
  const canRead = content.words.features.read;
  useEffect(() => canRead ? prepareTheater() : undefined, [canRead]);
  return (
    <FilmComes.Provider value={Comes}>
      <ListPage items={talks} features={content.words.features} {...{ Cards, Finds, GoOn, saved, last, useTexts, loadSource, Still, hrefOf, stillOf }} {...content} />
    </FilmComes.Provider>
  );
}

export default island(TalksPage);

const hrefOf = ({ id }) => `/talks/${id}`;
const Still = ({ item }) => <TalkStill talk={item} soon />;

/** What the search needs is on its way at once, and not only when its script has come. */
const loadSource = () => {
  ['/talks/subjects.json', '/talks/texts.json'].forEach((address) => fetched(address).catch(() => {}));
  return import('./found/ready.js');
};

/** The talk that was left part way on this device: { id, talk, from, done }, or null. */
function useLast(talks) {
  const id = useKept((kept) => kept.last);
  const second = useKept((kept) => kept.at[kept.last]);
  const talk = second && talks?.find((one) => one.id === id);
  return talk ? { id, talk, ...placeIn({ at: { [id]: second } }, talk) } : null;
}
