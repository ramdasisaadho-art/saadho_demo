import { ArticleEnd } from '#components/articles/ArticleEnd.jsx';

/** The page's own end. It comes by itself as it is seen, so for the playground it begins anew. */
export const AsNow = ({ drawn, ...given }) => (
  <div style={{ visibility: drawn === false ? 'hidden' : undefined }}>
    <ArticleEnd key={String(drawn)} {...given} />
  </div>
);
