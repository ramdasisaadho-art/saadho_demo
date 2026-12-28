import { ArticleEnd } from '#components/articles/ArticleEnd.jsx';

/** The site's own. It knows by itself when one has come to it, so before that it is only kept out of sight, and then begun anew. */
export const Now = ({ isHere = true, ...given }) => (
  <div key={String(isHere)} style={isHere ? undefined : { visibility: 'hidden' }}>
    <ArticleEnd {...given} />
  </div>
);
