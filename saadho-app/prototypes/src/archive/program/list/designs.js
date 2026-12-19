/* Archive: list designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { GROUNDS } from '../../assets.js';
import { variant } from '../../../lib/variant.js';
import { ListCarousel } from '../../../components/program/list/ListCarousel.jsx';
import { ListFocus } from './ListFocus.jsx';
import { ListWords } from './ListWords.jsx';
import { ListPlain } from './ListPlain.jsx';
import { ListLitany } from './ListLitany.jsx';
import { ListDeck } from './ListDeck.jsx';
import { ListCards } from './ListCards.jsx';
import { ListScene } from './ListScene.jsx';
import { ListIndex } from './ListIndex.jsx';

/* The carousel with each experience's icon brushed in gold, on the teal it was painted on,
   which meets the page as `groundBlend` says (Section's): dissolving into the paper above and
   below it (page), fading into the night at its top and foot (surface), held in a pool round
   the icons (pool); or deepened to the client's mockup, `ground`, filling the section to its
   borders (fill) */
const goldOnTeal = (groundBlend, ground = GROUNDS.tealClouds) =>
  variant(ListCarousel, { figure: 'gold', ground, groundBlend });

export const DESIGNS = {
  'gold-ink': goldOnTeal('fill', GROUNDS.tealInk),
  gold: goldOnTeal('page'),
  'gold-night': goldOnTeal('surface'),
  'gold-pool': goldOnTeal('pool'),
  // Each experience's painted icon in its emblem's place
  painted: variant(ListCarousel, { figure: 'painting' }),
  carousel: variant(ListCarousel, { figure: 'emblem', glow: false }),
  focus: ListFocus,
  words: ListWords,
  plain: ListPlain,
  litany: ListLitany,
  deck: ListDeck,
  cards: ListCards,
  scene: ListScene,
  index: ListIndex,
};
