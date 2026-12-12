import { BloomPhoto } from '../../components/BloomPhoto.jsx';
import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { formatDay } from '../../lib/satsang.js';
import { join } from './content.js';
import './join.css';

/**
 * The invitation, closing the page: Gurudev's folded hands printed onto the sand at the
 * right, and on the left how to join, with the coming Sundays and their languages.
 */
export function JoinSection({ sessions, status, onJoin }) {
  return (
    <section className="section join" id="join" aria-labelledby="join-title">
      <div className="container join__grid">
        {join.photo && <BloomPhoto photo={join.photo} inView className="join__photo" />}

        <div className="join__main">
          <h2 id="join-title" className="title reveal">
            {join.title}
          </h2>
          <p className="t-body join__line reveal">{join.line}</p>
          <div className="join__ctas reveal">
            <Button onClick={onJoin} iconAfter={<ArrowIcon />}>
              {status === 'upcoming' ? join.join : join.joinLive}
            </Button>
            <Button variant="text" href="#/ask">
              {join.ask}
            </Button>
          </div>
          <p className="t-meta join__note reveal">{join.note}</p>

          <ol className="join__sundays reveal" aria-label="Coming Sundays">
            {sessions.map((s) => (
              <li key={s.id}>
                <span className="t-statement t-statement--s">{formatDay(s.start)}</span>
                <span className="t-meta">{s.language ?? join.noLanguage}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
