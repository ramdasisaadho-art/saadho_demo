import { memo } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { say, timeOf } from '#lib/talks/tell.js';
import { Marked } from '../Marked.jsx';
import './said-lines.css';

const NONE = [];

/**
 * What is said in a talk, line by line, each with its time. The page is built with it, words alone
 * ({ language, lines }), so that it is there without script and for a search engine; the design that shows it
 * takes it from there (linesIn) and draws it again, given what it was given itself (README.md):
 * ref:   the list, for useInSight
 * film:  the line being said is lit; a press on a line plays from there
 * find:  the word found is marked, the one looked at more
 * share: a line has its sign to share it
 */
export function SaidLines({ ref, words, text, language = text.language, lines = text.lines, film, find, share }) {
  return (
    <ol className="said-lines" lang={language} ref={ref}>
      {lines.map(([at, said], i) => (
        <Line
          key={i}
          at={at}
          text={said}
          isNow={i === film?.now}
          marks={find?.marks?.get(i) ?? NONE}
          looked={find?.looked?.line === i ? find.looked.n : undefined}
          play={film?.play}
          playFrom={words?.playFrom}
          share={share}
          shareLine={words?.shareLine}
        />
      ))}
    </ol>
  );
}

const Line = memo(function Line({ at, text, isNow, marks, looked, play, playFrom, share, shareLine }) {
  const time = timeOf(at);
  return (
    <li className={isNow ? 'said-line is-now' : 'said-line'} data-at={at} data-yields="lines" aria-current={isNow || undefined}>
      {play ? (
        <button type="button" className="said-line__at t-meta" aria-label={say(playFrom, { time })} onClick={() => play(at)}>
          {time}
        </button>
      ) : (
        <span className="said-line__at t-meta">{time}</span>
      )}
      {share && (
        <button type="button" className="said-line__share" aria-label={shareLine} onClick={(e) => share(e.currentTarget, { at, text })}>
          <PenIcon name="share" />
        </button>
      )}
      {/* The time is the button; a press anywhere on the words does the same, unless it was to choose some of them */}
      <p className="said-line__words t-body-s" onClick={play && (() => window.getSelection().isCollapsed && play(at))}>
        <Marked text={text} marks={marks} at={looked} />
      </p>
    </li>
  );
});

/** The lines the page was built with, from the element that holds them: one list for each language. */
export const linesIn = (element) =>
  [...element.querySelectorAll('.said-lines')].map((list) =>
    [...list.children].map((line) => [Number(line.dataset.at), line.querySelector('.said-line__words').textContent]),
  );
