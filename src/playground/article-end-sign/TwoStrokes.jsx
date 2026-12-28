import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import { Painting } from '../tools/shared/article-end/Painting.jsx';
import { danda } from './signs.js';
import './two-strokes.css';

/** The last words on one line, closed as an old manuscript closes a verse: by two upright strokes of the brush. */
export const TwoStrokes = ({ signed, ...given }) => (
  <Ending {...given} className="two-strokes">
    <div className="two-strokes__line">
      {signed?.blessing && <Says at={150} as="t-statement-l" className="two-strokes__blessing">{signed.blessing}</Says>}
      {signed?.name && <Says at={650} as="t-statement-l" className="two-strokes__name">{signed.name}</Says>}
      <span className="two-strokes__sign">
        {danda.map((stroke, i) => <Painting key={i} painting={stroke} className="two-strokes__stroke" />)}
      </span>
    </div>
  </Ending>
);
