import { useMemo } from 'react';
import { NextRows } from '#components/rows/NextRows.jsx';
import { useOpenRows } from '#components/rows/useOpenRows.js';
import { TalkOpening } from '../rows/TalkOpening.jsx';
import { FullTalk } from './FullTalk.jsx';
import './next-opens.css';

/** What comes after a talk, the page's own way: a small name, and the three in one column, as rows that open where they
    stand. Given: README.md */
export function NextOpens({ next, fullTalk, words }) {
  const talks = useMemo(() => next.map(({ talk }) => talk), [next]);
  const { open, turn } = useOpenRows(talks);
  return (
    <NextRows className="next-opens" name={words.talk.next} foot={<FullTalk className="next-rows__onward" fullTalk={fullTalk} words={words} />}>
      {next.map(({ talk, href }) => <TalkOpening key={talk.id} talk={talk} href={href} open={open.has(talk.id)} onTurn={turn} clears data-next />)}
    </NextRows>
  );
}
