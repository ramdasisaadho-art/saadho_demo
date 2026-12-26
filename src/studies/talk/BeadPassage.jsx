import { memo } from 'react';
import { Marked } from '#components/talks/Marked.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { LONGEST } from './wordIn.js';
import './bead-passage.css';

const NONE = [];

/**
 * A passage on the mala: its bead, the thread to the next one, the sentence that stands for it with its time, and under
 * that, once it is open, all that is said in it. Shut, the whole row does one thing, and its chevron says it: it opens.
 * Open, its name stays in sight while one reads in it, with the chevron turned: a press there shuts it from anywhere.
 * id:      of its text;  passage: as passages.js gives it;  lines: the talk's
 * isOpen, isNow: it is the one being said;  isGone: it has been said
 * found:   finding a word: null where it isn't said here, else wordIn.js's; undefined while nobody is finding
 * now:     the number of the line being said, if it is in here;  marks, looked: of the word found (read/README.md)
 * onTurn:  (i) => void, the press on its name;  play, share, words: as a design is given them
 */
export const BeadPassage = memo(function BeadPassage({ i, id, passage, lines, isOpen, isNow, isGone, found, now, marks, looked, onTurn, play, share, words }) {
  const { at, name, paragraphs } = passage;
  const time = timeOf(at);
  return (
    <li className={cx('bead-passage', isOpen && 'is-open', isNow && 'is-now', isGone && 'is-gone', found && 'has-it', found === null && 'lacks-it')}>
      <span className="bead-passage__thread" data-thread>
        <Ornament name="rule-l" stretch="down" />
        <span className="bead-passage__gone">
          <Ornament name="rule-l" stretch="down" />
        </span>
      </span>
      <h3 className="bead-passage__head" data-head>
        <span className="bead-passage__strand">
          <Ornament name="rule-l" stretch="down" />
        </span>
        <span className="bead-passage__bead">
          <Ornament name="bead" />
        </span>
        <button type="button" className="bead-passage__name t-statement-s" aria-expanded={isOpen} aria-controls={id} aria-current={isNow || undefined} onClick={() => onTurn(i)}>
          <span className="bead-passage__words">
            <span className="arrive" key={found ? found.words : name}>
              {found ? <Marked text={found.words} marks={found.marks} most={LONGEST} /> : name}
            </span>{' '}
            <span className="bead-passage__at t-meta">{time}</span>
            {found?.count > 1 && <span className="bead-passage__times t-meta arrive">{say(words.times, { n: found.count })}</span>}
          </span>
          <PenIcon name="down" />
        </button>
      </h3>
      <div className="bead-passage__text t-body-s" id={id} data-text inert={!isOpen}>
        <button type="button" className="bead-passage__play t-meta" onClick={() => play(at)}>
          <PlayIcon />
          {say(words.playFrom, { time })}
        </button>
        {paragraphs.map((own) => (
          <p key={own[0]}>
            {own.map((line) => (
              <Line
                key={line}
                n={line}
                at={lines[line][0]}
                text={lines[line][1]}
                isNow={line === now}
                marks={marks?.get(line) ?? NONE}
                looked={looked?.line === line ? looked.n : undefined}
                {...{ play, share, words }}
              />
            ))}
          </p>
        ))}
      </div>
    </li>
  );
});

/** A line, running on from the one before it. A press on it plays it; the keyboard has a button for that, seen when it is there. */
const Line = memo(function Line({ n, at, text, isNow, marks, looked, play, share, words }) {
  return (
    <>
      <span
        className={cx('bead-line', isNow && 'is-now')}
        data-line={n}
        aria-current={isNow || undefined}
        onClick={(e) => !e.target.closest('button') && window.getSelection().isCollapsed && play(at)}
      >
        <button type="button" className="bead-line__sign bead-line__play" aria-label={say(words.playFrom, { time: timeOf(at) })} onClick={() => play(at)}>
          <PlayIcon />
        </button>
        {share && (
          <button type="button" className="bead-line__sign bead-line__share" aria-label={words.shareLine} onClick={(e) => share(e.currentTarget, { at, text })}>
            <PenIcon name="share" />
          </button>
        )}
        <Marked text={text} marks={marks} at={looked} />
      </span>{' '}
    </>
  );
});
