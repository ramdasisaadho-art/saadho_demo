import { FoundLine } from '#sections/Talks/found/FoundLine.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { MomentWay } from './MomentWay.jsx';
import { SAYS } from './says.js';
import './caption.css';

/** What he said lies on the picture, as it will in the theater; a press on it leads there. Under the title less is left to read. */
export const caption = ({ talk, tells, at, isFirst, isOn, enter, from }) => ({
  sign:
    at === undefined ? (
      <TheaterSign talk={talk} isNamed={isFirst} inert={isOn} onClick={(e) => enter(e, 0)} />
    ) : (
      <Caption {...{ talk, tells, at, isOn }} onClick={(e) => enter(e, at)} />
    ),
  line: at === undefined ? undefined : { tells: { kind: 'said', text: '' }, lead: null },
  under: at === undefined ? undefined : (line) => <div className="caption-rest">{line}</div>,
  moment: (one) => <MomentWay {...one} onClick={(e) => enter(e, from(one.at))} />,
});

function Caption({ talk, tells, at, isOn, onClick }) {
  const { theater } = useTalksContext().words;
  return (
    <span className={cx('film-caption', isOn && 'is-gone')} inert={isOn}>
      <span className="film-caption__name t-meta" aria-hidden="true">
        <TheaterIcon />
        {theater.name}
        <span className="film-caption__at">{timeOf(tells.at)}</span>
      </span>
      <span className="film-caption__his found-ink--gold">
        <FoundLine tells={tells} lead={null} />
      </span>
      <button type="button" className="film-caption__way" aria-label={`${say(SAYS.from, { time: timeOf(tells.at) })}: ${talk.title}`} onClick={onClick} />
    </span>
  );
}
