/** The wall is laid in pieces of so many roles, each with its photographs among them; so what stands there stays as it is while more come. */
export const PIECE = 9;
/** How many fields a row has where it has most. A piece is always whole rows of them, and so of two as well */
const ROW = 4;

/**
 * The roles as the fields of a wall, with as many photographs among them as make its last row whole, and spread over it:
 * [{ role } or { photo: a place, 'ashram' | 'city' | 'home', turn, isExtra }].
 * turn: 0 or 1, by turns from piece to piece: another photograph of the same place
 * isExtra: it would be too much where the wall is one column
 */
export function wallOf(roles) {
  const all = [];
  for (let from = 0; from < roles.length; from += PIECE) {
    const some = roles.slice(from, from + PIECE);
    const count = (ROW - (some.length % ROW)) % ROW;
    // First the places these roles are done at
    const places = [...new Set([...some.map((role) => role.where), 'ashram', 'city', 'home'])];
    const total = some.length + count;
    const left = [...some];
    // Before the first, and then as evenly as can be, each a field further on in its row
    const spots = new Map(Array.from({ length: count }, (_, i) => [Math.min(i * (Math.ceil(total / count) + (total > ROW * 2 ? 1 : 0)), total - 1), i]));
    for (let at = 0; at < total; at++) {
      const i = spots.get(at);
      if (i !== undefined) all.push({ photo: places[i], key: `${from}-${places[i]}`, turn: (from / PIECE) % 2, isExtra: i > 0 && i * 4 > some.length });
      else all.push({ role: left.shift(), key: roles[from + some.length - left.length - 1].key });
    }
  }
  return all;
}
