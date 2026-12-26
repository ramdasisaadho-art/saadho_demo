/**
 * Two beside each other, and one that is open has the row for itself: which row each stands in, and which column.
 * Each keeps to its own column for good, so as one opens the others only go down or up. The one that opens stays
 * where it is, and the one beside it goes under it.
 * talks: in their order;  open: a Set of ids
 * Returns a Map of ids to styles, with the side each belongs to.
 */
export function placesInTwo(talks, open) {
  const places = new Map();
  const columns = [0, 1].map((side) => talks.filter((_, i) => i % 2 === side));
  for (let row = 1; columns.some((column) => column.length); row++) {
    const wide = columns.find((column) => column.length && open.has(column[0].id));
    for (const column of wide ? [wide] : columns) {
      const talk = column.shift();
      if (!talk) continue;
      const isRight = column === columns[1];
      places.set(talk.id, { side: isRight ? 'right' : 'left', '--row': row, '--column': wide ? '1 / -1' : isRight ? 2 : 1 });
    }
  }
  return places;
}
