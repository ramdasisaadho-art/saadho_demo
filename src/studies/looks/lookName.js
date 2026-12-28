/** The name a look has in the address, ?set=…: its title in plain letters and figures. Of a title with none of those, `look`. */
export const nameOf = (title) => title.normalize('NFKD').toLowerCase().replace(/\p{M}+/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'look';

/** Whether a title says the same as another. */
const isSame = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The one of `looks` that stands in the way of a new title, if one does. */
export function inTheWay(title, looks) {
  const name = nameOf(title);
  // One that has no name of its own in plain letters gets a number (freeName)
  return looks.find((look) => isSame(look.title, title) || (name !== 'look' && look.name === name));
}

export function freeName(title, looks) {
  const name = nameOf(title);
  let free = name;
  for (let n = 2; looks.some((look) => look.name === free); n += 1) free = `${name}-${n}`;
  return free;
}
