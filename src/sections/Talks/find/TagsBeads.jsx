import { useRef } from 'react';
import { isPlainClick } from '#lib/links.js';
import { Still } from '../ListOrFound.jsx';
import { BeadRow } from './BeadRow.jsx';
import { byPlace } from './inPlaces.js';
import { PlaceDoors } from './PlaceDoors.jsx';
import { carryWord } from './rowTurns.js';
import { useRowTurns } from './useRowTurns.js';
import './tags-beads.css';

/** How many of the first subjects stand in the row: as many as a small laptop has room for. */
const BEADS = 6;

/**
 * The way to subjects from the head: the first of them on small beads of dark glass, on one thread right under
 * the search, in its night. The last is "Every subject", unless the search says it (everySaid). The head stays as
 * it is with one chosen (stays): its bead is lit, and what has none of its own stands on the last. While something is
 * searched for, a bead changes where it is looked for, and the words stay.
 * "Every subject" turns the row into the five places, one under another (opens), and a place unfolds its lines (PlaceDoors).
 * What it is given: src/sections/Talks/find/README.md, "Its parts".
 */
export function TagsBeads({ words, standing, index, everything, one, search, choose, openAll, every, lines, everySaid }) {
  const root = useRef(null);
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
  /** A subject in the lines: it goes to its bead as the row comes back. */
  const closing = (subject) => {
    const link = linkOf(subject);
    return {
      ...subject,
      link: {
        ...link,
        onClick: (e) => {
          if (!isPlainClick(e)) return;
          carryWord(e.currentTarget.firstElementChild, () => root.current.querySelector('.bead-room:not([data-away]) [data-lit] :is(.bead__name, .bead__word)'), root.current);
          link.onClick(e);
          every.close(e);
        },
      },
    };
  };
  const row = standing.slice(0, BEADS);
  const inRow = row.some(({ on }) => on);
  const places = byPlace(index, words.places).map((place) => ({ ...place, topics: place.topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) })) }));
  useRowTurns(every, {
    rows: () => root.current.querySelectorAll(':scope > .bead-room, .tags-beads__places'),
    partsOf,
    chosen: one?.name,
    chosenIn: (row) => row.querySelector('.bead--one[data-lit], .bead--last[data-lit] button'),
  });
  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads" ref={root}>
      <BeadRow
        away={every.isOpen}
        beads={row.map((subject) => ({ key: subject.key, name: words.short[subject.key] ?? subject.name, link: linkOf(subject), isLit: subject.on, isPale: !subject.count }))}
        last={one && !inRow ? one.name : null}
        hasLast={!everySaid}
        every={words.subjects.every}
        takeOff={words.sentence.takeOff}
        onOpen={openAll}
        onLetGo={linkOf(everything).onClick}
        inPlace
      />
      <div className="tags-beads__room" ref={lines}>
        <div className="tags-beads__places" data-away={!every.isOpen || undefined} inert={!every.isOpen}>
          <Still on={!every.isOpen}>
            <PlaceDoors places={places} open={every.place} show={every.show} label={words.search.subjects} all={words.subjects.all} />
          </Still>
        </div>
      </div>
    </div>
  );
}
TagsBeads.root = 'has-beads';
TagsBeads.saysEvery = 'always';
TagsBeads.says = BEADS;
TagsBeads.stays = true;
TagsBeads.opens = true;

/** Bead by bead: the glass, if it has one, and what is in it and around it. The first of the one row becomes the first of the other. */
const partsOf = (room) =>
  [...room.querySelectorAll('.bead')].map((bead, pair) => {
    const glass = bead.querySelector('.bead__glass');
    return { pair, glass, words: [...bead.children].filter((el) => el !== glass) };
  });
