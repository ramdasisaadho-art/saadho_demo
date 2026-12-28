import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './last-line.css';

/** The text's own last line, in its letters and as near as its next paragraph: the blessing at one edge, the name at the other, as a verse is closed. */
export const LastLine = ({ signed, ...given }) => (
  <Ending {...given} className="last-line">
    <p className="last-line__words">
      {signed?.blessing && <Says at={200} as="t-highlight" className="last-line__blessing">{signed.blessing}</Says>}{' '}
      {signed?.name && <Says at={1000} as="t-highlight" className="last-line__name">{signed.name}</Says>}
    </p>
  </Ending>
);
