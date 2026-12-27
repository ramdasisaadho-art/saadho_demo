import { PIECES } from './pieces.js';

/* Which versions are no news any more, remembered in this browser: those that were there when one first came to the
   playground, and those one has looked at since. 'card-face/begins' */
const KEY = 'saadho-playground-seen-versions';
const idsOf = ({ name, versions }, some = versions) => some.map((version) => `${name}/${version}`);

let seen;
function read() {
  if (seen) return seen;
  const all = Object.values(PIECES).flatMap((piece) => idsOf(piece));
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    seen = new Set(kept ?? all);
    if (!kept) localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // No storage here: nothing is new
    seen = new Set(all);
  }
  return seen;
}

export const isNew = (piece, version) => (version ? !read().has(`${piece.name}/${version}`) : piece.versions.some((one) => !read().has(`${piece.name}/${one}`)));

/** Remembered at once; they are called new until one goes on. Returns what is to be done then. */
export function markSeen(piece, versions) {
  const ids = idsOf(piece, versions.filter(Boolean));
  try {
    localStorage.setItem(KEY, JSON.stringify([...new Set([...read(), ...JSON.parse(localStorage.getItem(KEY) ?? '[]'), ...ids])]));
  } catch {
    // They stay new
  }
  return () => ids.forEach((id) => read().add(id));
}
