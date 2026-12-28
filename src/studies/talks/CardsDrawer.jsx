import { useRef } from 'react';
import { TalkList } from '#components/talks/TalkList.jsx';
import { CardDrawer } from './still/CardDrawer.jsx';
import { useOpenTalks } from '#components/talks/rows/useOpenTalks.js';

/**
 * The talks, one under another, each film whole on a sheet of paper that slides out from under it once one asks for more
 * (CardDrawer). Beside their words the films stand by turns on the left and on the right; on a tablet two stand in a row,
 * under the newest, each in a place of its own, which it keeps while a film beside it takes the whole width.
 * items (the talks), lead, cell: as every list of cards takes them (ListPage). A film left part way says so itself, the newest too
 */
export function CardsDrawer({ items: talks, lead, cell }) {
  const list = useRef(null);
  const { open, turn } = useOpenTalks(talks);
  return (
    <TalkList className={CardDrawer.list} ref={list} lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardDrawer key={talk.id} talk={talk} isOpen={open.has(talk.id)} onTurn={() => turn(talk.id)} soon={!i} isLarge={lead && !i} isRight={i % 2 > 0} {...placeOf(i, lead)} />
      ))}
    </TalkList>
  );
}
CardsDrawer.needsTexts = true;
CardsDrawer.saysGoOn = true;

/** Where a card stands, two in a row; the newest has a row to itself. */
function placeOf(i, lead) {
  const at = lead && i ? i + 1 : i;
  return { row: Math.floor(at / 2) + 1, column: (at % 2) + 1 };
}
