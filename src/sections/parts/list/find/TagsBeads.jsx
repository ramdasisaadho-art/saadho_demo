import { BeadRow } from './BeadRow.jsx';
import { linkWithin } from './linkWithin.js';
import './tags-beads.css';

/** How many of the first subjects stand in the row: as many as a small laptop has room for. */
const BEADS = 6;

/**
 * The way to subjects from the head: the first of them on small beads of dark glass, on one thread right under
 * the search, in its night. The last is "Every subject", unless the search says it (everySaid). The head stays as
 * it is with one chosen (stays): its bead is lit, and what has none of its own stands on the last. While something is
 * searched for, a bead changes where it is looked for, and the words stay.
 * Where the search's glass grows into every subject (every), it comes to lie over them: they go by light before it, and are back
 * once it has gone.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsBeads({ words, standing, everything, one, search, choose, openAll, every, everySaid }) {
  const linkOf = (subject) => linkWithin(subject, { q: search.q, choose });
  const row = standing.slice(0, BEADS);
  const inRow = row.some(({ on }) => on);
  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads">
      <BeadRow
        away={every?.isOpen}
        beads={row.map((subject) => ({ key: subject.key, name: words.short[subject.key] ?? subject.name, link: linkOf(subject), isLit: subject.on, isPale: !subject.count }))}
        last={one && !inRow ? one.name : null}
        hasLast={!everySaid}
        every={words.subjects.every}
        takeOff={words.sentence.takeOff}
        onOpen={openAll}
        onLetGo={linkOf(everything).onClick}
        inPlace={Boolean(every)}
      />
    </div>
  );
}
TagsBeads.root = 'has-beads';
TagsBeads.saysEvery = 'always';
TagsBeads.says = BEADS;
TagsBeads.stays = true;
TagsBeads.lit = '[data-lit] :is(.bead__name, .bead__word)';
