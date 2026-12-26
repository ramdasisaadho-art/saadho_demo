import { useRef } from 'react';
import { TalkList } from '#components/talks/TalkList.jsx';
import { CardDrawer } from './still/CardDrawer.jsx';
import { useOpenTalks } from './useOpenTalks.js';

/**
 * The talks, one under another, each film whole on a sheet of paper that slides out from under it once one asks for more
 * (CardDrawer). Beside their words the films stand by turns on the left and on the right.
 * talks, lead, cell: as every list of cards takes them (TalksPage). A film left part way says so itself, the newest too
 */
export function CardsDrawer({ talks, lead, cell }) {
  const list = useRef(null);
  const { open, turn } = useOpenTalks(talks);
  return (
    <TalkList className={CardDrawer.list} ref={list} lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardDrawer key={talk.id} talk={talk} isOpen={open.has(talk.id)} onTurn={() => turn(talk.id)} soon={!i} isLarge={lead && !i} isRight={i % 2 > 0} />
      ))}
    </TalkList>
  );
}
CardsDrawer.needsTexts = true;
CardsDrawer.saysGoOn = true;
