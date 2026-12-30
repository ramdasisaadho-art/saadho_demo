import { arrives } from '#components/arrive/arrives.js';
import { QuoteSaffron } from '#components/QuotePainting.jsx';
import './pass-said.css';

/** Further down, each in its own moment, with much room: the tradition's line and what it means, and then Gurudev's words, which it leads to. */
export function PassSaid({ dana }) {
  return (
    <div className="container pass-said">
      <div className="pass-said__line" ref={arrives}>
        <p className="pass-said__sanskrit t-hindi" lang="sa">{dana.sanskrit}</p>
        <p className="t-statement-l">{dana.intro}</p>
      </div>
      <div className="pass-said__quote">
        <QuoteSaffron size="t-title" name={dana.quote.name}><p>{dana.quote.text}</p></QuoteSaffron>
      </div>
    </div>
  );
}
