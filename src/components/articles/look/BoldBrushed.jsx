import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import { island } from '#lib/island.jsx';

/** Bold words as a stroke of the brush behind them. The other kinds there were: /playground/bold-words */
export const BoldBrushed = ({ children }) => <BrushedWords kind="full">{children}</BrushedWords>;

export default island(BoldBrushed);
