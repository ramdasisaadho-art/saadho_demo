import { FirstLetter, letterOf } from './Drawn.jsx';
import './start-margin.css';

const serif = letterOf('--font-serif', 400);
const hindi = letterOf('--font-devanagari', 300);
const formOf = (letter, lang) => (lang === 'hi' ? hindi : serif)(letter, lang);

/** The first letter stands in the margin, five lines high, and the text keeps its edge. In a narrow window the first paragraph steps aside for it. */
export const StartMargin = (props) => <FirstLetter {...props} className="start-margin" formOf={formOf} lines={5} gap={0.8} inMargin />;
