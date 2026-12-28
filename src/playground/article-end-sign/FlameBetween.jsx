import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './flame-between.css';

/** A small flame in gold leaf, the site's own, between the blessing and the name; over the blessing, where there is no name. */
export const FlameBetween = ({ signed, ...given }) => (
  <Ending {...given} className="flame-between">
    <div className={cx('flame-between__line', signed?.name && 'flame-between__line--both')}>
      {signed?.name && <Says at={1000} as="t-statement-m" className="flame-between__blessing">{signed.blessing}</Says>}
      <span className="flame-between__sign">
        <Ornament name="flame-two-tongues-gold" className="flame-between__flame" />
      </span>
      {signed?.name
        ? <Says at={1500} as="t-statement-m" className="flame-between__name">{signed.name}</Says>
        : signed?.blessing && <Says at={1000} as="t-statement-m" className="flame-between__blessing">{signed.blessing}</Says>}
    </div>
  </Ending>
);
