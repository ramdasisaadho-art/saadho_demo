import { BrushMarks } from './BrushMarks.jsx';

/** Words in a line that the brush has marked, in place of bold. kind, laid: BrushMarks.jsx */
export const BrushedWords = ({ kind, laid, children }) => (
  <span className="brushed-words">
    {children}
    <BrushMarks kind={kind} laid={laid} />
  </span>
);
