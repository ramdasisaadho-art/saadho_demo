import { BrushedWords } from '#components/brushed/BrushedWords.jsx';

/** A section's title on a pale stroke of the brush. Its section has the class `seva-brush-part`, which keeps the stroke over its ground. */
export const BrushTitle = ({ children }) => <BrushedWords kind="title">{children}</BrushedWords>;
