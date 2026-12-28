import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import { Painting } from '../tools/shared/article-end/Painting.jsx';
import { openTurn } from './signs.js';
import './open-turn.css';

/** A small open circle at the text's edge, drawn in one turn, the blessing and the name beside it; Save and Share across from them. */
export const OpenTurn = ({ signed, ...given }) => (
  <Ending {...given} className="open-turn">
    <div className="open-turn__signed">
      <Painting painting={openTurn} className="open-turn__sign" />
      <div>
        {signed?.blessing && <Says at={1100} as="t-statement-l" className="open-turn__blessing">{signed.blessing}</Says>}
        {signed?.name && <Says at={1600} as="t-statement-s" className="open-turn__name">{signed.name}</Says>}
      </div>
    </div>
  </Ending>
);
