import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { formatDay } from '../../lib/satsang.js';
import { join } from './content.js';

export function JoinSection({ sessions, status, onJoin }) {
  return (
    <section className="section join" id="join" aria-labelledby="join-title">
      <div className="container join__grid">
        <div className="join__main reveal">
          <h2 id="join-title" className="title">
            {join.title}
          </h2>
          <p className="t-body join__line">{join.line}</p>
          <div className="join__ctas">
            <Button onClick={onJoin} iconAfter={<ArrowIcon />}>
              {status === 'upcoming' ? join.join : 'Join now'}
            </Button>
            <Button variant="text" href="#/ask">
              {join.ask}
            </Button>
          </div>
          <p className="t-meta join__note">{join.note}</p>
        </div>

        <ol className="join__sundays reveal" aria-label="Coming Sundays">
          {sessions.map((s) => (
            <li key={s.id}>
              <span className="t-statement t-statement--s">{formatDay(s.start)}</span>
              <span className="t-meta">{s.language ?? 'Language to be shared'}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
