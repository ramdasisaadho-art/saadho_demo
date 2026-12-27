import { TalkList } from '#components/talks/TalkList.jsx';
import { CardDetails } from './card/CardDetails.jsx';
import { CardLead } from './card/CardLead.jsx';
import './cards-details.css';

// TODO(perf, mid): as twelve talks are added all those before them are drawn again (22 ms of script at 200 cards, about five times that
// on a phone; a guess). Wrap CardDetails in memo(). For that its `talk` has to stay the same object: useTexts (useTalksData.js) makes all
// 449 anew when the texts come, so let it keep those in `own`. And the context has to stay still: see the TODO in useTalksPage.js, which comes first.
/**
 * The list of talks, each a card of two faces: its film, played where it stands, with the first words of what it is
 * about; and its details. "Read on" draws the film back into the corner, and the same words rise and go on where it had
 * been; the small film is the way back. A film that plays is held while the details are read, and goes on from the same
 * second. Turned, a card is as high as it was: the words scroll in their place (SoftScroll).
 * talks, lead, cell: as every list of cards takes them (TalksPage). A film left part way says so itself
 * goOn: { from, done } where the newest is the film left part way
 * Card: how one stands among the others, if not as on the page (a study's)
 */
export function CardsDetails({ talks, lead, cell, goOn, Card = CardDetails }) {
  return (
    <TalkList className="cards-details" lead={lead} cell={cell}>
      {talks.map((talk, i) => (lead && !i ? <CardLead key={talk.id} talk={talk} goOn={goOn} soon /> : <Card key={talk.id} talk={talk} soon={!i} />))}
    </TalkList>
  );
}
CardsDetails.needsTexts = true;
CardsDetails.phoneStep = 8;
CardsDetails.saysGoOn = true;
