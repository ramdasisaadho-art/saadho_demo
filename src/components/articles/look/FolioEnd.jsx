import { arrives } from '#components/arrive/arrives.js';
import { BarIcon } from '#components/icons/BarIcon.jsx';
import { print } from '#components/icons/brushDrawings.js';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import { Ending } from './Ending.jsx';
import './folio-end.css';

/**
 * The site's lotus, and the last words with it: as one gets there it comes up, and the words just after. What it is given: ArticleEnd.jsx, and
 *   look  its name in the sheet;  under: what lies under the lotus;  as: the role its blessing is set in
 */
export function Colophon({ signed, look, under, as, ...given }) {
  return (
    <Ending {...given} className={cx('colophon', `colophon--${look}`)}>
      <div className="colophon__sign" ref={arrives}>
        <span className="colophon__lotus" data-lights aria-hidden="true">
          {under}
          <BarIcon name="sadhana" />
        </span>
        {signed && (
          <div className="colophon__words" data-rises data-lights="1">
            {signed.blessing && <p className={as} data-said="blessing">{signed.blessing}</p>}
            {signed.name && <p className="colophon__name t-statement-s" data-said="name">{signed.name}</p>}
          </div>
        )}
      </div>
    </Ending>
  );
}

/** The lotus is pressed into clay, as the footer's prints are. */
const STAMP = (
  <svg className="colophon__stamp" viewBox="0 0 40 40" focusable="false">
    <path fill="url(#icon-clay-print)" d={print.path} />
    <path fill="var(--pigment-ash)" opacity=".85" d={print.light} />
  </svg>
);

/** How an article ends: the lotus printed in clay, the last words beside it, and a stroke of the brush on to Save and Share. */
export const FolioEnd = (props) => <Colophon {...props} look="folio" as="t-statement-l" under={STAMP} />;

export default island(FolioEnd);
