import { BrushedWords } from '#components/brushed/BrushedWords.jsx';

/* Bold words as the brush marks them, each in one of its kinds (components/brushed/BrushMarks.jsx); beside each other: /playground/bold-words */
const brushed = (kind) => ({ children }) => <BrushedWords kind={kind}>{children}</BrushedWords>;

export const BoldStroke = brushed('full');
export const BoldHalf = brushed('half');
export const BoldDip = brushed('dip');
export const BoldClay = brushed('clay');
export const BoldLine = brushed('line');
