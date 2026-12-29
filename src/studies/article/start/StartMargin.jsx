import { FirstLetter, serifLetter } from './Drawn.jsx';
import './start-margin.css';

/** The first letter stands in the margin, five lines high, and the text keeps its edge. In a narrow window the first paragraph steps aside for it. */
export const StartMargin = (props) => <FirstLetter {...props} className="start-margin" formOf={serifLetter} lines={5} gap={0.8} inMargin />;
