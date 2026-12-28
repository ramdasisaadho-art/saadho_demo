import { useMemo, useRef } from 'react';
import { TalkList } from '#components/talks/TalkList.jsx';
import { withFace } from '#lib/talks/faces.js';
import { useColumns } from './useColumns.js';
import { OpeningRow } from '#components/talks/rows/OpeningRow.jsx';
import { useOpenTalks } from '#components/talks/rows/useOpenTalks.js';
import './cards-opens.css';

/**
 * The talks as rows, each of which opens where it stands: its film, and all that is told of it, with
 * nothing cut. Any number are open at once, and each folds by its own press. Where there is width for
 * columns each flows on its own, so opening one moves only what is under it.
 * items (the talks), cell: as every list of cards takes them (ListPage); the newest is a row like the others
 */
export function CardsOpens({ items: given, cell }) {
  const list = useRef(null);
  // The page's list comes without it: picked, each talk brings its own from the build
  const talks = useMemo(() => given.map(withFace), [given]);
  const { open, turn } = useOpenTalks(talks);
  useColumns(list);
  return (
    <div className="cards-opens">
      <TalkList className="cards-opens__list" ref={list} cell={cell}>
        {talks.map((talk, i) => (
          <OpeningRow key={talk.id} talk={talk} open={open.has(talk.id)} soon={i < 2} onTurn={turn} />
        ))}
      </TalkList>
    </div>
  );
}
CardsOpens.needsTexts = true;
CardsOpens.allAlike = true;
