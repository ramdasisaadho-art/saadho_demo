import { isPlainClick } from '#lib/links.js';
import { BeadRow } from './BeadRow.jsx';
import './tags-beads.css';

/** How many of the first subjects stand in the row: as many as a small laptop has room for. */
const BEADS = 6;

/**
 * The way to subjects from the head: the first of them on small beads of dark glass, in one row right under
 * the search, in its night. The last is "Every subject", unless the search says it (everySaid). The head stays as
 * it is with one chosen (stays): its bead is lit, and what has none of its own stands on the last. While something is
 * searched for, a bead changes where it is looked for, and the words stay.
 * What it is given: src/sections/Talks/find/README.md, "Its parts".
 */
export function TagsBeads({ words, standing, everything, one, search, choose, openAll, everySaid }) {
  const { q } = search;
  const linkOf = ({ link, change }) =>
    q?.trim()
      ? {
          ...link,
          onClick: (e) => {
            if (!isPlainClick(e)) return;
            e.preventDefault();
            choose({ ...change, q });
          },
        }
      : link;
  const row = standing.slice(0, BEADS);
  const inRow = row.some(({ on }) => on);
  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads">
      <BeadRow
        beads={row.map((subject) => ({ key: subject.key, name: words.short[subject.key] ?? subject.name, link: linkOf(subject), isLit: subject.on, isPale: !subject.count }))}
        last={one && !inRow ? one.name : null}
        hasLast={!everySaid || Boolean(one && !inRow)}
        every={words.subjects.every}
        takeOff={words.sentence.takeOff}
        onOpen={openAll}
        onLetGo={linkOf(everything).onClick}
      />
    </div>
  );
}
TagsBeads.root = 'has-beads';
TagsBeads.saysEvery = 'always';
TagsBeads.says = BEADS;
TagsBeads.stays = true;
