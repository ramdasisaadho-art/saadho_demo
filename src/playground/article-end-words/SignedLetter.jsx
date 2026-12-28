import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './signed-letter.css';

/** Signed as a letter is, low at the right: the blessing small, the name larger under it. Save and Share are at the left, on the name's line. */
export const SignedLetter = ({ signed, ...given }) => (
  <Ending {...given} className="signed-letter">
    {signed?.blessing && <Says at={200} as="t-highlight" className="signed-letter__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={1100} as="t-title-s" className="signed-letter__name">{signed.name}</Says>}
  </Ending>
);
