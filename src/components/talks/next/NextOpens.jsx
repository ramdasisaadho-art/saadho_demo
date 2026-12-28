import { useMemo } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { OpeningRow } from '../rows/OpeningRow.jsx';
import { useOpenTalks } from '../rows/useOpenTalks.js';
import { FullTalk } from './FullTalk.jsx';
import './next-opens.css';

/** What comes after a talk, the page's own way: a small name, and the three in one column, as rows that open where they
    stand. Given: README.md */
export function NextOpens({ next, fullTalk, words }) {
  const talks = useMemo(() => next.map(({ talk }) => talk), [next]);
  const { open, turn } = useOpenTalks(talks);
  return (
    <section className="next-opens" aria-labelledby="next">
      <h2 className="next-opens__name t-label" id="next" ref={arrives} data-yields>{words.talk.next}</h2>
      <div className="next-opens__list">
        {next.map(({ talk, href }) => <OpeningRow key={talk.id} talk={talk} href={href} open={open.has(talk.id)} onTurn={turn} clears data-next />)}
      </div>
      <div ref={arrives}>
        <FullTalk className="next-opens__full" fullTalk={fullTalk} words={words} />
      </div>
    </section>
  );
}
