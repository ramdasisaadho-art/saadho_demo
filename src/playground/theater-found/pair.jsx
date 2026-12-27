import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { MomentWay } from '#sections/Talks/found/MomentWay.jsx';
import { Lead, LeadWords, TheaterWord } from './Lead.jsx';
import { SAYS } from './says.js';
import './pair.css';

/** In the place of "Said at 1:35:" stand the two ways to that moment: it plays here, or in the theater. */
export const pair = (given) => ({
  line: { lead: <Two {...given} /> },
  moment: (one) => <MomentWay at={one.at} onClick={(e) => given.enter(e, given.from(one.at))} />,
});

function Two({ talk, tells, at, isOpen, enter, here }) {
  const { theater } = useTalksContext().words;
  const isMoment = at !== undefined;
  const label = `${isMoment ? say(theater.watchFrom, { time: timeOf(tells.at) }) : theater.watch}: ${talk.title}`;
  return (
    <Lead className="two-ways" way={<TheaterWord inert={isOpen} label={label} onClick={(e) => enter(e, at ?? 0)} />}>
      {isMoment ? (
        <WordButton className="two-ways__here" inert={isOpen} icon={<PlayIcon />} aria-label={`${say(SAYS.here, { time: timeOf(tells.at) })}: ${talk.title}`} onClick={() => here(at)}>
          {timeOf(tells.at)}
        </WordButton>
      ) : (
        <LeadWords tells={tells} />
      )}
    </Lead>
  );
}
