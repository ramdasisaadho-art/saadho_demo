import { PenIcon } from '#components/icons/PenIcon.jsx';
import { arrowsAlong } from './arrowsAlong.js';
import './tags-beads.css';

/** How many of the first subjects stand in the row: as many as a small laptop has room for. */
const BEADS = 6;

/**
 * The way to subjects from the head: the first of them on small beads of dark glass, in one row right under
 * the search, in its night. The last is "Every subject", unless the search says it (everySaid). Where it has no room the row slides sideways.
 * What it is given: src/sections/Talks/find/README.md, "Its parts".
 */
export function TagsBeads({ words, first, openAll, everySaid }) {
  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads">
      <ul className="tags-beads__row" onKeyDown={arrowsAlong}>
        {first.slice(0, BEADS).map(({ key, name, link }) => (
          <li key={key}>
            <a className="tags-beads__bead t-body-s" data-opens={key} {...link}>
              {words.short[key] ?? name}
            </a>
          </li>
        ))}
        {!everySaid && (
          <li>
            <button type="button" className="tags-beads__bead t-body-s" aria-haspopup="dialog" onClick={openAll}>
              {words.subjects.every}
              <PenIcon name="down" />
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
TagsBeads.root = 'has-beads';
TagsBeads.saysEvery = 'always';
TagsBeads.says = BEADS;
