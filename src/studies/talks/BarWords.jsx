import { useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext, useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { TurningYear } from './TurningYear.jsx';
import { useReading } from './useReading.js';
import './bar-words.css';

/** Where there is room for one thing that is chosen, and all of it stands together. */
const NARROW = '(max-width: 599px)';

/**
 * What a bar that stays says: the year one is in, then the subject, and what else is chosen. The year is the way
 * through the list's own, a press where it has one (TalksContext, `bar`); else it is only told. The subject
 * opens every subject; what is chosen can be taken off right there.
 * now, change, onChange: as the bar is given them (find/README.md)
 */
export function BarWords({ now, change, onChange, className }) {
  const { words, setBar } = useTalksContext();
  const { chosen, reading } = useBarContext();
  const narrow = useMediaQuery(NARROW);
  const subject = useRef(null);
  const { ways } = chosen;
  const together = narrow && ways.length > 0;
  const name = [chosen.subject && now, ...(together ? ways.map(({ said }) => said) : [])].filter(Boolean).join(', ');
  // What is taken off is gone: the keyboard goes on to the subject
  const takeOff = (off) => (e) => {
    off();
    if (e.detail === 0) subject.current.focus({ preventScroll: true });
  };
  return (
    <div className={cx('bar-words', className)}>
      <span className="bar-words__year" ref={setBar} />
      {reading && <Told {...reading} />}
      <span className="bar-words__one" data-chosen={name ? '' : undefined}>
        <button type="button" className="bar-words__subject t-body-s" ref={subject} aria-haspopup="dialog" onClick={onChange}>
          {name ? (
            <>
              <span className="bar-words__name">{name}</span>
              <span className="visually-hidden">. {change ?? words.sentence.change}</span>
            </>
          ) : (
            <>
              <span className="bar-words__every">{words.subjects.every}</span>
              <span className="bar-words__short">{words.bar.subjects}</span>
              <PenIcon name="down" />
            </>
          )}
        </button>
        {name && (
          <button type="button" className="bar-words__off" aria-label={`${name}: ${words.sentence.takeOff}`} onClick={takeOff(together ? chosen.clear : chosen.everything)}>
            <PenIcon name="close" />
          </button>
        )}
      </span>
      {!narrow &&
        ways.map(({ key, said, off }) => (
          <button key={key} type="button" className="bar-words__way t-body-s arrive" onClick={takeOff(off)}>
            {said}
            <PenIcon name="close" />
            <span className="visually-hidden">: {words.sentence.takeOff}</span>
          </button>
        ))}
    </div>
  );
}

/** The year of the talk one looks at, where the way through the list doesn't say it. */
function Told({ within, talks }) {
  const at = useReading(within, talks.length);
  const year = talks[Math.max(at, 0)]?.published.slice(0, 4);
  return year && <span className="bar-words__told t-statement-s"><TurningYear year={year} /></span>;
}
