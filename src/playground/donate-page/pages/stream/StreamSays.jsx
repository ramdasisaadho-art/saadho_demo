import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import './stream-says.css';

/** What is said of giving, a few words at a time with much room: the old verse and what our tradition says, then Gurudev's sentence. dana: words.dana */
export function StreamSays({ dana: { sanskrit, eyebrow, intro, quote } }) {
  return (
    <div className="container stream-says">
      <div className="stream-says__tradition" ref={arrives}>
        <p className="stream-says__small t-label">{eyebrow}</p>
        <p className="stream-says__verse t-hindi" lang="sa">{sanskrit}</p>
        <p className="stream-says__intro t-statement-l">{intro}</p>
      </div>
      <div className="stream-says__quote" ref={arrives}>
        <Quote quote={quote.text} name={quote.name} size="l" align="center" marks sign="brush" />
      </div>
    </div>
  );
}
