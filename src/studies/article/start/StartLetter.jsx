import { FirstLetter, letterOf } from './Drawn.jsx';
import './start-letter.css';

const serif = letterOf('--font-serif', 400);
const hindi = letterOf('--font-devanagari', 300);
const formOf = (letter, lang) => (lang === 'hi' ? hindi : serif)(letter, lang);

/** The first letter three lines high, in the serif and in clay, set into the text. In Hindi it hangs from the text's own upper line, which goes on out of it. */
export const StartLetter = (props) => <FirstLetter {...props} className="start-letter" formOf={formOf} lines={3} gap={props.lang === 'hi' ? 0.34 : 0.5} />;
