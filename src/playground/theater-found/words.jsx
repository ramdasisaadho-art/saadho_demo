import { useTalksContext } from '#components/talks/TalksContext.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { Lead, LeadWords, TheaterWord } from './Lead.jsx';
import { MomentWay } from './MomentWay.jsx';
import { SAYS } from './says.js';
import './words.css';

/** What he said is itself the way: a press on his words opens the theater there. They stand as each moment does on the open card, the time
    before them. Other words aren't his: over those stands "Theater". */
export const words = ({ talk, tells, at, isOpen, enter, from }) => ({
  line: { lead: at === undefined ? <Other {...{ talk, tells, isOpen, enter }} /> : null },
  under: at === undefined ? undefined : (line) => <His {...{ talk, tells, at, isOpen, enter }}>{line}</His>,
  moment: (one) => <MomentWay {...one} isWhole onClick={(e) => enter(e, from(one.at))} />,
});

function Other({ talk, tells, isOpen, enter }) {
  const { theater } = useTalksContext().words;
  return (
    <Lead way={<TheaterWord inert={isOpen} label={`${theater.watch}: ${talk.title}`} onClick={(e) => enter(e, 0)} />}>
      <LeadWords tells={tells} />
    </Lead>
  );
}

const His = ({ talk, tells, at, isOpen, enter, children }) => (
  <div className="his-words">
    <button type="button" className="his-words__way" inert={isOpen} aria-label={`${say(SAYS.from, { time: timeOf(tells.at) })}: ${talk.title}`} onClick={(e) => enter(e, at)} />
    <span className="his-words__at t-meta" aria-hidden="true">
      <TheaterIcon />
      {timeOf(tells.at)}
    </span>
    {children}
  </div>
);
