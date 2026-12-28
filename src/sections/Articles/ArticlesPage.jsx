import { useEffect, useMemo } from 'react';
import { Photo } from '#components/Photo.jsx';
import { useListContext } from '#components/ListContext.js';
import { useKept } from '#components/articles/kept.js';
import { watchTheWayOver } from '#components/talks/wayOver.js';
import { island } from '#lib/island.jsx';
import { FoundGroup } from '#sections/parts/list/found/FoundGroup.jsx';
import { ListPage } from '#sections/parts/list/ListPage.jsx';
import { MoreOn } from '#sections/parts/list/more/MoreRests.jsx';
import { ArticlesGrid } from './ArticlesGrid.jsx';
import './articles-look.css';

/**
 * The articles: a page that is a list (parts/list/ListPage.jsx), as the talks' is, of articles.
 *   articles   all of them, newest first, each
 *     slug        its name, for a key
 *     href        where it is read: undefined until it has a text. Without it an article is no link, and nothing to press or focus
 *     title       up to about 100 letters
 *     lang        'en' | 'hi': what it is written in, for `lang` on its title and opening
 *     day         '21 Jun 2023';  published: '2023-06-21', for <time dateTime>
 *     minutes     5
 *     topics      ['Mind', 'Emotions']: one or two names;  topicKeys, tagKeys: what it is filed under, by keys
 *     opening     one to three sentences
 *     line        one sentence of Gurudev's from it, in the article's language
 *     from?       'First Post': the paper it stood in first
 *     summary?    what it is about, in the writer's words
 *     short?      what its card says once it is open, one of the kinds in card/shorts.js. Without it the card doesn't open
 *     picture?    for <Photo photo={picture} sizes="…" />, in a place painted with var(--tint): picture.tint. Not every one has it
 * The rest is the content (articles.js).
 */
export function ArticlesPage({ articles, ...content }) {
  const items = useMemo(() => articles.map(asItem), [articles]);
  const saved = useKept((kept) => kept.saved);
  useEffect(watchTheWayOver, []);
  return <ListPage items={items} step={6} short={6} look="articles-look" Cards={Cards} Finds={Finds} More={MoreOn} {...{ saved, loadSource, Still, hrefOf }} {...content} />;
}

export default island(ArticlesPage);

/** An article as a list knows its items: all that is written of it can be searched. */
const asItem = (article) => {
  const { slug, title, summary, opening, line, topicKeys, tagKeys, lang, published } = article;
  return { id: slug, title, summary: [summary, opening, line].filter(Boolean).join(' '), topics: topicKeys, tags: tagKeys, language: lang, published, article };
};

const loadSource = () => import('./ready.js');
const hrefOf = ({ article }) => article.href;

const Still = ({ item: { article: { picture } } }) => (
  <span className="article-still" style={{ '--tint': picture?.tint }}>
    {/* Its title stands under it */}
    {picture && <Photo photo={{ ...picture, alt: '' }} sizes="180px" />}
  </span>
);

const Cards = ({ items, lead }) => <ArticlesGrid articles={items.map(({ article }) => article)} words={useListContext().words.card} isFirst={Boolean(lead)} />;

/** What is found: the same cards, the best first. */
function Finds({ answer: { list, counts }, talk }) {
  return (
    <FoundGroup name={useListContext().words.search.items} count={counts.all}>
      <Cards items={list.map(({ id }) => talk(id))} />
    </FoundGroup>
  );
}
// There are few enough for all to be there
Finds.few = () => Infinity;
