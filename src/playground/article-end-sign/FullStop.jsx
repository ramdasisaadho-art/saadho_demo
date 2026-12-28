import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import { Painting } from '../tools/shared/article-end/Painting.jsx';
import { fullStop } from './signs.js';
import './full-stop.css';

/** One round touch of the brush in the middle, the full stop of the whole article; the blessing and the name under it. */
export const FullStop = ({ signed, ...given }) => (
  <Ending {...given} className="full-stop">
    <Painting painting={fullStop} className="full-stop__sign" />
    {signed?.blessing && <Says at={900} as="t-statement-l" className="full-stop__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={1400} as="t-statement-s" className="full-stop__name">{signed.name}</Says>}
  </Ending>
);
