import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { Hold, Leave, Other, ReadingSheet, ToNow, Valley } from '#components/talks/read/sheet/ReadingSheet.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import './room.css';

/**
 * The room the five designs share: the film, what is pressed in one row at its foot, the words, and the footer's valley, which
 * nothing lies on. The ring stands in the middle of the row and never moves; what comes and goes (the field that finds, the way
 * back) has places of its own at the head and the foot of the words, where nothing gives way to it.
 * name:     the design's
 * open:     useOpenRoom's
 * isAway:   one reads elsewhere while he goes on;  onBack(): back to him
 * room:     a ref to what the words stand in, which hears the hand
 * flows:    they flow through it (useFlow), and are lost at its ends
 * labels:   { before, next }, read aloud: where the arrows go, if not to the sentence before and after
 * over:     what stands over the words, under the row (the talk's sections)
 */
export function Room({ name, open, isAway, onBack, room, flows, labels, over, children }) {
  const { reading, here } = open;
  const { words, find, sky = 'valley' } = reading.given;
  const { painting, night } = useTalksContext().words.skies[sky];
  return (
    <ReadingSheet reading={reading} isAway={isAway} sky={sky} night={night} className={cx('reading-sky', `reading-sky--${name}`)}>
      <Valley painting={painting} className="reading-sky__valley" />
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

/** What is pressed: finding a word at the film's left edge, the other language at its right, and in the middle the ring
    between the arrows and the times. */
function Row({ open: { reading, step, canStep }, labels }) {
  const { words, film, find, talk } = reading.given;
  return (
    <div className="reading-sky__row reading__hand" data-yields>
      <WordButton className="reading-sky__find" ref={find.button} icon={<PenIcon name="search" />} aria-expanded={find.isOpen} onClick={find.isOpen ? find.close : find.open}>
        {words.find}
      </WordButton>
      <div className="reading-sky__hold">
        <Time className="reading-sky__time--now" of={film.isOver ? talk.seconds : (film.second ?? 0)} />
        <Arrow by={-1} label={labels.before} isOut={!canStep(-1)} onPress={step} />
        <Hold reading={reading} />
        <Arrow by={1} label={labels.next} isOut={!canStep(1)} onPress={step} />
        <Time of={talk.seconds} />
      </div>
      <Other reading={reading} className="reading-sky__other" />
    </div>
  );
}

const Time = ({ of, className }) => (
  <span className={cx('reading-sky__time t-meta', className)} aria-hidden="true">
    {timeOf(of)}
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
