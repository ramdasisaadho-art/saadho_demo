import { Says } from '../tools/shared/article-end/Ending.jsx';
import { Light, LitEnding } from './LitEnding.jsx';
import './ring-end.css';

/** The blessing is said, and from its last word one ring of light goes out, as on still water. The name comes as it passes; then there are only the words. */
export const RingEnd = ({ signed, ...given }) => (
  <LitEnding {...given} className="ring-end">
    {signed?.blessing && (
      <p className="ring-end__blessing">
        <Says at={200} as="t-title">{signed.blessing}</Says>
        <Light className="ring-end__ring" />
      </p>
    )}
    {signed?.name && <Says at={2300} as="t-heading" className="ring-end__name">{signed.name}</Says>}
  </LitEnding>
);
