import { ArticleEnd } from '../ArticleEnd.jsx';
import { FolioEnd } from './FolioEnd.jsx';
import { RingEnd } from './RingEnd.jsx';

/** The ends the site has (parts.js, `end`), each what draws it, for the playground and the studies. (The page itself takes only its own: ../ArticleEnd.astro) */
export const ENDS = { edges: ArticleEnd, ring: RingEnd, folio: FolioEnd };
