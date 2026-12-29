import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import { island } from '#lib/island.jsx';
import './bold-lined.css';

/** Bold words with the site's brush line under them, one for each line they take: drawn once, as one comes to it. */
export const BoldLined = ({ children }) => <BrushedWords kind="under">{children}</BrushedWords>;

export default island(BoldLined);
