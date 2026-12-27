import { cardAt } from '../address.js';
import { withChanges } from '../../playground/tools/address.js';
import { ALL, lookOf, REAL, SCREENS } from '../../playground/tools/look.js';

/*
  How a component is first seen, from what the playground knows of it already (pieces.js): a small thing close up, alone and large;
  what fills a page, or a screen, on a phone, a tablet and a laptop beside each other. Where there is no room for three (`isNarrow`), on one of them:
  a whole screen on the laptop, which fills the width, a part of a page on the phone, where it can be read.
*/
/** As wide as this a thing still counts as small (px). */
const SMALL = 600;
export const CLOSE = 'close';
/** Where three screens beside each other would be stamps; what is said stands under the versions there (card-page.css). */
export const NARROW = '(max-width: 859px)';

export const isSmall = ({ wide, screen, tile = {} }) => wide !== 'page' && (tile.width ? tile.width <= SMALL : !wide && !screen);

/** The screens that are seen in a view. */
export const roomsOf = (view) => (view === ALL ? Object.keys(SCREENS) : [view]);

const firstOf = (piece, isNarrow) => {
  if (isSmall(piece)) return CLOSE;
  if (!isNarrow) return ALL;
  return piece.screen ? 'laptop' : 'phone';
};

/** One of the three screens, where there is room for all of them. */
export const isLarge = ({ view }, isNarrow) => !isNarrow && Object.hasOwn(SCREENS, view);

/** What the address says of one version: lookOf's (playground/tools/look.js), and `view`: CLOSE, ALL, or one of SCREENS. */
export function seenOf(address, piece, version, isNarrow) {
  const params = new URLSearchParams(address.split('?')[1]);
  params.set('version', version);
  const look = lookOf(params, piece);
  const asked = look.room === REAL ? CLOSE : look.room;
  const isThere = SCREENS[asked] || (asked === ALL && !isNarrow) || (asked === CLOSE && isSmall(piece));
  const first = asked === ALL && isNarrow ? (piece.screen ? 'laptop' : 'phone') : firstOf(piece, isNarrow);
  return { ...look, view: isThere ? asked : first };
}

/**
 * The address of a version, from where one is: with the same task beside it, on the same screen, and in the state one has chosen if it is of the same component. Else it
 * plays what it is about.
 */
export function hrefOf(card, id, address, from) {
  const params = new URLSearchParams(address.split('?')[1]);
  const isAlike = id.split('/')[0] === from.piece;
  const kept = Object.fromEntries(['task', 'room', ...(isAlike ? ['state', 'on', 'speed'] : [])].map((key) => [key, params.get(key)]));
  return withChanges(cardAt(card.key, { version: id }), kept);
}
