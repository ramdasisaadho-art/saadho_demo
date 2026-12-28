import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './alone-pair.css';

/** In the middle, after a long rest: the blessing, small, and a breath later the name, the larger of the two. */
export const AlonePair = ({ signed, ...given }) => (
  <Ending {...given} className="alone-pair">
    {signed?.blessing && <Says at={200} as={signed.name ? 't-statement-m' : 't-title'} className="alone-pair__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={1500} as="t-title" className="alone-pair__name">{signed.name}</Says>}
  </Ending>
);
