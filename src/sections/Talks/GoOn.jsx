import { BrushLine } from '#components/icons/BrushLine.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './go-on.css';

/**
 * The talk that was left part way on this device: a small still of it with the line of what was watched, and
 * "Go on from 1:28", or "Go on" alone where the row is short. Its title comes as one is near, in the room there is; without a pointer it is there.
 * from: the second its page goes on from;  done: how much has been watched, in %
 */
export function GoOn({ talk, from, done }) {
  const { words } = useTalksContext();
  return (
    <a className="go-on arrive" data-next href={`/talks/${talk.id}`}>
      <span className="go-on__press">
        <TalkStill talk={talk} done={done} soon className="go-on__still" />
        <span className="go-on__from">
          <span>{words.list.goOn}</span> <span>{say(words.list.goOnAt, { time: timeOf(from) })}</span>
          <BrushLine />
        </span>
      </span>
      <span className="go-on__title" lang={langOf(talk.title)}>
        {talk.title}
      </span>
    </a>
  );
}
