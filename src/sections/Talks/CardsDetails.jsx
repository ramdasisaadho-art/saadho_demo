import { TalkList } from '#components/talks/TalkList.jsx';
import { CardDetails } from './card/CardDetails.jsx';
import { CardLead } from './card/CardLead.jsx';
import './cards-details.css';

/**
 * The list of talks, each a card of two faces: its film, played where it stands, with the first words of what it is
 * about; and its details. "Read on" draws the film back into the corner, and the same words rise and go on where it had
 * been; the small film is the way back. A film that plays is held while the details are read, and goes on from the same
 * second. Turned, a card is as high as it was: the words scroll in their place (SoftScroll).
 * items (the talks), lead, cell: as every list of cards takes them (ListPage). A film left part way says so itself
 * goOn: { from, done } where the newest is the film left part way
 * Card: how one stands among the others, if not as on the page (a study's)
 */
export function CardsDetails({ items: talks, lead, cell, goOn, Card = CardDetails }) {
  return (
    <TalkList className="cards-details" lead={lead} cell={cell}>
      {talks.map((talk, i) => (lead && !i ? <CardLead key={talk.id} talk={talk} goOn={goOn} soon /> : <Card key={talk.id} talk={talk} soon={!i} />))}
    </TalkList>
  );
}
CardsDetails.needsTexts = true;
CardsDetails.phoneStep = 8;
CardsDetails.saysGoOn = true;
