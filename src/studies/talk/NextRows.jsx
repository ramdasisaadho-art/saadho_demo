import { TalkList } from '#components/talks/TalkList.jsx';
import { TalkRow } from '#components/talks/TalkRow.jsx';
import { FullTalk } from '#components/talks/next/FullTalk.jsx';
import './next-rows.css';

/** What comes after a talk, the page's own way: a small name, and the three as rows. Given: README.md */
export function NextRows({ next, fullTalk, words }) {
  return (
    <section className="next-rows" aria-labelledby="next">
      <h2 className="next-rows__name t-label" id="next">{words.talk.next}</h2>
      <TalkList>
        {next.map(({ talk, href }) => <TalkRow key={talk.id} talk={talk} href={href} data-next />)}
      </TalkList>
      <FullTalk className="next-rows__full" fullTalk={fullTalk} words={words} />
    </section>
  );
}
