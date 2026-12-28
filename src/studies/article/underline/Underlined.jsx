import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import './underlined.css';

/** The site's brush line under words in a line, one for each line they take: drawn once, as one comes to it. A link's is there from the start. */
export const Underlined = ({ isLink, children }) => <BrushedWords kind="under" laid={isLink || undefined}>{children}</BrushedWords>;

/** Bold words with that line under them. */
export const BoldLined = ({ children }) => <Underlined>{children}</Underlined>;
