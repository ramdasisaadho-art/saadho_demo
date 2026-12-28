import { Light, LitEnding } from '#components/articles/look/LitEnding.jsx';
import './line-end.css';

/** One movement of the pen: it writes the blessing, goes on from its last letter in a fine gold line that thins away, and ends in the name. A light goes with its tip. */
export const LineEnd = ({ signed, ...given }) => (
  <LitEnding {...given} className="line-end">
    <div className="line-end__pen">
      <div className="line-end__written">
        <p className="line-end__line">
          {signed?.blessing && <span className="line-end__blessing t-title">{signed.blessing}</span>}
          {' '}
          {/* Heavy where the pen comes from the letter, and hardly there at its end */}
          <svg className="line-end__stroke" viewBox="0 0 200 4" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 2.4C24 .9 62 1.2 104 1.9 140 2.4 172 2.4 200 2.1 172 2.8 138 3 102 2.8 60 2.6 26 2.9 0 3.6Z" />
          </svg>
          {' '}
          {signed?.name && <span className="line-end__name t-heading">{signed.name}</span>}
        </p>
      </div>
      <Light className="line-end__tip" />
    </div>
  </LitEnding>
);
