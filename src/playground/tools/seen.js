import { PIECE_NAMES } from './pieces.js';

/* Which pieces are no news any more, remembered in this browser: those that were there when one first came to the
   playground, and those whose own page one has opened since */
const KEY = 'saadho-playground-seen';

export function seenPieces() {
  try {
    const seen = JSON.parse(localStorage.getItem(KEY));
    if (seen) return seen;
    localStorage.setItem(KEY, JSON.stringify(PIECE_NAMES));
  } catch {
    // No storage here: nothing is new
  }
  return PIECE_NAMES;
}

export function markSeen(name) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...seenPieces(), name])]));
  } catch {
    // It stays new
  }
}
