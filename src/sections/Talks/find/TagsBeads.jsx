import { useLayoutEffect, useRef } from 'react';
import { isPlainClick } from '#lib/links.js';
import { BeadRow } from './BeadRow.jsx';
import { byPlace } from './inPlaces.js';
import { PlaceLines } from './PlaceLines.jsx';
import { carryWord, turnRow } from './rowTurns.js';
import './tags-beads.css';

/** How many of the first subjects stand in the row: as many as a small laptop has room for. */
const BEADS = 6;

/**
 * The way to subjects from the head: the first of them on small beads of dark glass, in one row right under
 * the search, in its night. The last is "Every subject", unless the search says it (everySaid). The head stays as
 * it is with one chosen (stays): its bead is lit, and what has none of its own stands on the last. While something is
 * searched for, a bead changes where it is looked for, and the words stay.
 * "Every subject" turns the row into the five places (opens), and a place unfolds its lines under it.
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
  useRowTurns(root, every);
  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads" ref={root}>
      <BeadRow
        away={every.isOpen}
        beads={row.map((subject) => ({ key: subject.key, name: words.short[subject.key] ?? subject.name, link: linkOf(subject), isLit: subject.on, isPale: !subject.count }))}
        last={one && !inRow ? one.name : null}
        hasLast={!everySaid || Boolean(one && !inRow)}
        every={words.subjects.every}
        takeOff={words.sentence.takeOff}
        onOpen={openAll}
        onLetGo={linkOf(everything).onClick}
        inPlace
      />
      <BeadRow
        away={!every.isOpen}
        beads={places.map(({ name }) => ({ key: name, name, opens: true, isLit: name === every.place, link: { onClick: () => every.show(name) } }))}
        close={{ label: words.subjects.close, onClick: every.close }}
      />
      <PlaceLines places={places} open={every.place} ref={lines} className="tags-beads__lines" />
    </div>
  );
}
TagsBeads.root = 'has-beads';
TagsBeads.saysEvery = 'always';
TagsBeads.says = BEADS;
TagsBeads.stays = true;
TagsBeads.opens = true;

/** The one row turns into the other (turnRow), and the keyboard goes along: to the first place; back, to the bead that is
    lit now, or to what opened them. */
function useRowTurns(root, { isOpen, opener, from }) {
  const was = useRef(isOpen);
  const running = useRef([]);
  useLayoutEffect(() => {
    if (was.current === isOpen) return;
    was.current = isOpen;
    const rooms = [...root.current.querySelectorAll(':scope > .bead-room')];
    const [comes, out] = isOpen ? [rooms[1], rooms[0]] : rooms;
    running.current = turnRow({ comes: partsOf(comes), out: partsOf(out), at: from.current, running: running.current });

    const had = document.activeElement;
    const isLost = had.closest('[inert]');
    if (!isLost) return;
    const stands = opener.current?.isConnected && !opener.current.closest('[inert]') && opener.current;
    (isOpen ? comes.querySelector('.bead') : (comes.querySelector('.bead--one[data-lit], [data-lit] > button') ?? stands ?? comes.querySelector('.bead')))?.focus({ preventScroll: true });
  }, [root, isOpen, opener, from]);
}

/** Bead by bead: the glass, and what is in it and around it. The first of the one row becomes the first of the other. */
const partsOf = (room) =>
  [...room.querySelectorAll('li > .bead, .bead-row__last > .bead:not(.bead-row__room)')].map((bead, pair) => {
    const glass = bead.querySelector('.bead__glass');
    return { pair, glass, words: [...bead.children].filter((el) => el !== glass) };
  });
