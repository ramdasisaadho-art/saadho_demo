import { useMemo } from 'react';
import { ListContext } from '#components/ListContext.js';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { SaveTool } from '#components/talks/SaveTalk.jsx';
import { useSharing } from '#components/talks/useSharing.jsx';
import { island } from '#lib/island.jsx';
import { save, useKept } from './kept.js';

const FEATURES = { save: true, share: true };

/**
 * Save and Share, an article's: the talks' own (components/talks/about/TalkTools.jsx), and the panel that Share opens.
 * article: { slug, title, href };  words: { talk: { save, saved }, sharing }, as the talks' page says them
 */
export function ArticleTools({ article, words }) {
  const context = useMemo(() => ({ words, features: FEATURES }), [words]);
  const { share, near, panel } = useSharing(article);
  return (
    <ListContext.Provider value={context}>
      <TalkTools talk={article} share={share} nearShare={near} Saves={SaveArticle} />
      {panel()}
    </ListContext.Provider>
  );
}

export default island(ArticleTools);

const SaveArticle = ({ talk: { slug }, bare }) => <SaveTool isSaved={useKept((kept) => kept.saved.includes(slug))} save={() => save(slug)} bare={bare} />;
