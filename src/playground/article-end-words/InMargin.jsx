import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './in-margin.css';

/** The blessing in the margin, where the names of the parts stand, and the name beside it on the text's edge. In a narrow window it stands over the name, as they do over their words. */
export const InMargin = ({ signed, ...given }) => (
  <Ending {...given} className={signed?.name ? 'in-margin' : 'in-margin in-margin--no-name'}>
    {signed?.blessing && <Says at={200} as="t-heading" className="in-margin__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={1100} as="t-statement-l" className="in-margin__name">{signed.name}</Says>}
  </Ending>
);
