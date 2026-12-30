import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import './brush-title.css';

/** A section's title on a pale stroke of the brush. */
export const BrushTitle = ({ children }) => <span className="seva-brush-title"><BrushedWords kind="title">{children}</BrushedWords></span>;
