import { Ornament } from '#components/icons/Ornament.jsx';
import { island } from '#lib/island.jsx';
import { Says } from './Ending.jsx';
import { Light, LitEnding } from './LitEnding.jsx';
import './ring-end.css';

/**
 * How an article ends: its blessing, and with it one ring of light that goes out from the last word, as on still water. The name comes as it
 * passes; then there are only the words. Where nothing was said, a short stroke of the brush stands in their place, and the ring goes out from that.
 * What it is given: ArticleEnd.jsx;  isHere: Ending.jsx
 */
export const RingEnd = ({ signed, ...given }) => (
  <LitEnding {...given} className="ring-end">
    <p className={signed?.blessing ? 'ring-end__last' : 'ring-end__last ring-end__last--stroke'}>
      <Says at={0} as="t-title" data-said="blessing">{signed?.blessing ?? <Ornament name="rule-s" />}</Says>
      <Light className="ring-end__ring" />
    </p>
    {signed?.name && <Says at={350} as="t-heading" className="ring-end__name" data-said="name">{signed.name}</Says>}
  </LitEnding>
);

export default island(RingEnd);
