import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { OpenCircle } from '../../OpenCircle.jsx';
import { useTalksContext } from '../../TalksContext.js';
import { FindIn } from '../FindIn.jsx';
import { ValleyNight } from '../valley/ValleyNight.jsx';
import { Hold, Leave, Other, ReadingSheet, ToNow } from './ReadingSheet.jsx';
import { useRoomLight } from './useRoomLight.js';
import { WordButton } from './WordButton.jsx';
import './room.css';

/**
 * The room in which a talk is read: the film, what is pressed in one row at its foot, the words, and the footer's valley, which
 * nothing lies on. The ring stands in the middle of the row and never moves; what comes and goes (the field that finds, the way
 * back) has places of its own at the head and the foot of the words, where nothing gives way to it.
 * As he speaks it becomes evening over the valley, and night (useRoomLight.js).
 * name:     the design's (FlowSheet.jsx is the page's; the playground's `reading-sky` has others)
 * open:     useOpenRoom's
 * isAway:   one reads elsewhere while he goes on;  onBack(): back to him
 * room:     a ref to what the words stand in, which hears the hand
 * flows:    they flow through it (useFlow), and are lost at its ends
 * labels:   { before, next }, read aloud: where the arrows go, if not to the sentence before and after
 * over:     what stands over the words, under the row (the talk's sections)
 */
export function Room({ name, open, isAway, onBack, room, flows, labels, over, children }) {
  const { reading, here } = open;
  const { words, find } = reading.given;
  const { sky, valley } = useRoomLight(reading);
  return (
    <ReadingSheet reading={reading} isAway={isAway} sky={sky} className={cx('reading-sky', `reading-sky--${name}`)}>
      <ValleyNight {...valley} className="reading-sky__valley" />
      <div className="reading-sky__all">
        <div className="reading-sky__film" ref={reading.place} />
        <Row open={open} labels={labels ?? words} />
        {over}
        <div className="reading-sky__words">
          <div className={cx('reading-sky__room', flows && 'reading-sky__room--flows')} ref={room} data-said-room>
            {children}
          </div>
          {find.isOpen && (
            <div className="reading-sky__field arrive">
              <FindIn words={words} find={find} line />
            </div>
          )}
          <div className="reading-sky__back">
            {isAway && !find.isOpen && <ToNow reading={reading} onBack={onBack} />}
            {!isAway && here.left !== null && !find.isOpen && <GoOn reading={reading} here={here} />}
          </div>
        </div>
      </div>
      <Leave reading={reading} className="reading-sky__leave reading__hand" />
    </ReadingSheet>
  );
}

/** What is pressed, in three groups: at the film's left edge what is for the words (finding one, the other language), in the middle
    the ring between its arrows, at the right edge how far he has come. What changes its length grows into the room between them. */
function Row({ open: { reading, step, canStep }, labels }) {
  const { words, find } = reading.given;
  return (
    <div className="reading-sky__row reading__hand" data-yields>
      <div className="reading-sky__for-words">
        <WordButton className="reading-sky__find" ref={find.button} icon={<PenIcon name="search" />} aria-expanded={find.isOpen} onClick={find.isOpen ? find.close : find.open}>
          {words.find}
        </WordButton>
        <Other reading={reading} />
      </div>
      <div className="reading-sky__hold">
        <Arrow by={-1} label={labels.before} isOut={!canStep(-1)} onPress={step} />
        <Hold reading={reading} Face={OpenCircle} />
        <Arrow by={1} label={labels.next} isOut={!canStep(1)} onPress={step} />
      </div>
      <Time {...reading.given} />
    </div>
  );
}

/** Where he is, and how long it all is: "10:59 / 12:12". */
const Time = ({ film, talk }) => (
  <span className="reading-sky__time t-meta" aria-hidden="true">
    <span className="reading-sky__now">{timeOf(film.isOver ? talk.seconds : (film.second ?? 0))}</span>
    <span className="reading-sky__of">{timeOf(talk.seconds)}</span>
  </span>
);

const Arrow = ({ by, label, isOut, onPress }) => (
  <button type="button" className={cx('reading-sky__arrow', by < 0 && 'reading-sky__arrow--before')} aria-label={label} aria-disabled={isOut || undefined} onClick={() => onPress(by)}>
    <ArrowIcon />
  </button>
);

/** At rest and far from where the film stopped: he goes on from there. */
const GoOn = ({ reading, here }) => {
  const { goOn, goOnAt } = useTalksContext().words.list;
  return (
    <button
      type="button"
      className="reading-sky__go-on t-body-s arrive"
      onClick={() => {
        reading.hold.current.focus({ preventScroll: true });
        here.goOn();
      }}
    >
      {goOn} {say(goOnAt, { time: timeOf(here.left) })}
    </button>
  );
};
