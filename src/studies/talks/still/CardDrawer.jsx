import { useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOpen, TalkQuestion } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { ms } from '#lib/motion.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { useGrowingFilm } from '../useGrowingFilm.js';
import { beginOf } from './beginOf.js';
import { holdRow, letRow } from './holdRow.js';
import { LeafSteps } from './LeafSteps.jsx';
import { Leaves } from './Leaves.jsx';
import { StillFilm } from './StillFilm.jsx';
import { StillKept } from './StillKept.jsx';
import { StillName } from './StillName.jsx';
import { StillSays } from './StillSays.jsx';
import { StillTurn } from './StillTurn.jsx';
import { useStillCard } from './useStillCard.js';
import './card-drawer.css';

const heightOf = (el) => el.getBoundingClientRect().height;
// The way each paper's height is on: the next takes it from where it is seen
const growing = new WeakMap();

/**
 * The paper's own part in the card's turn (useStillCard): it is told how far it has to go, in px, and what lies in its
 * way, so that no letter is cut by its edge (card-drawer.css, data-turns).
 * Under the film the card may be shorter at once as it folds: its paper keeps the height it goes away with (--paper-h).
 * Beside the film it waits a little lower than the film is, and grows to the height of what it carries as it comes
 * (--paper-grows). In px too: Safari can't go from cqw to a %.
 */
function turnPaper(card) {
  const [paper, written, foot] = ['paper', 'written', 'foot'].map((part) => card.querySelector(`.card-drawer__${part}`));
  const seen = heightOf(paper);
  holdRow(card);
  // From partly behind the header the film stays as it is, while it stays
  card.style.setProperty('--film-lies', `${card.querySelector('.still-film').getBoundingClientRect().top}px`);
  growing.get(paper)?.cancel();
  const was = { paper: heightOf(paper), foot: foot.offsetTop };
  card.style.setProperty('--paper-h', `${was.paper}px`);
  return ({ pace, opens }) => {
    const is = { paper: heightOf(paper), foot: foot.offsetTop };
    const [rest, open] = opens ? [was, is] : [is, was];
    const told = { '--paper-open': open.paper, '--foot-rest': rest.foot, '--foot-open': open.foot, '--written-at': written.offsetTop };
    Object.entries(told).forEach(([name, px]) => card.style.setProperty(name, `${px}px`));
    card.dataset.turns = '';
    const way = card.getAnimations().find((one) => one.transitionProperty === '--drawer-way');
    way?.finished.then(() => delete card.dataset.turns, () => {});

    if (!getComputedStyle(paper).getPropertyValue('--paper-grows') || Math.abs(seen - is.paper) < 1) return;
    // Turned halfway it has as much of the time as of the way, as CSS turns a transition
    const part = Math.min(1, Math.abs((seen - is.paper) / (was.paper - is.paper)) || 1);
    growing.set(paper, paper.animate({ height: [`${seen}px`, `${is.paper}px`] }, { ...pace, duration: pace.duration * part }));
  };
}

/**
 * A drawer. The film lies on a sheet of paper of which only the edge is seen; opened, the paper slides out from under
 * it over the summary, with what is asked written on it. The film, the name and the two ways lie over the paper and
 * stay where they are.
 *
 * Beside its film (a laptop) the paper has its room from the start, and nothing else on the page moves. Under it (a phone;
 * a tablet, where two cards stand in a row; any film that plays) it comes down, and what is under the card makes room
 * for as much as it is longer than the summary.
 *
 * At rest the card says one thing: the summary, which is short where there is a question to read; else its first
 * sentence, and all of it is on the paper. Two in a row it is cut at four lines, and goes on to its end on the paper.
 *
 * isRight: beside its film the words are on the left
 * isLarge: the newest: the same card, with more of the row for its film, or all of it
 * row, column: its place where two stand in a row
 */
export function CardDrawer({ talk, isOpen, onTurn, soon, isRight, isLarge, row, column }) {
  const { words } = useTalksContext();
  const id = useId();
  const { summary, questions = [] } = talk;
  const [at, setAt] = useState(0);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn, parts: ['.still-film', '.card-drawer__foot'], beside: turnPaper });
  const { film, ...place } = useGrowingFilm(talk, card);
  const wasOn = useRef(film.on);
  useLayoutEffect(() => {
    if (wasOn.current !== film.on) arrive(card.current);
    wasOn.current = film.on;
  }, [film.on, card]);
  useLayoutEffect(() => {
    if (!isOpen && !film.on) letRow(card.current);
  }, [isOpen, film.on, card]);
  const play = (second) => {
    holdRow(card.current);
    film.play(second);
  };
  const from = film.on ? 0 : place.from;

  const isAsked = questions.length > 0;
  const said = isAsked ? (summary ?? `${words.card.asked}: ${beginOf(questions[0])}`) : summary && beginOf(summary);
  const leaves = isAsked ? questions.map((question) => <TalkQuestion key={question} question={question} />) : [summary && <StillSays key="says" text={summary} isWhole />];
  return (
    <article
      className={cx('card-drawer', isLarge && 'card-drawer--large', isRight && 'card-drawer--right', isOpen && 'is-open', film.on && 'has-film')}
      ref={card}
      data-talk={talk.id}
      data-row={row}
      style={{ '--row': row, '--column': column }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !isOpen && film.on) {
          e.stopPropagation();
          film.stop();
        } else onKeyDown(e);
      }}
    >
      <StillFilm {...place} film={{ ...film, play }} soon={soon} />
      <div className="card-drawer__side" data-settle="words">
        <StillName talk={talk} isLarge={isLarge} />
        {said && <StillSays text={said} aria-hidden={isOpen || undefined} />}
        <div className="card-drawer__foot">
          <TalkOpen talk={talk} label={from ? say(words.talk.goOnFrom, { time: timeOf(from) }) : undefined} />
          <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}paper`} onClick={turn} />
          {film.on && (
            <button type="button" className="card-drawer__shut t-meta" onClick={film.stop}>
              <PenIcon name="close" />
              {words.card.closeFilm}
            </button>
          )}
        </div>
        {/* Its edge can be pressed too. What is written on it slides as one with it, being placed by the name over it */}
        <div className="card-drawer__paper" aria-hidden="true" onClick={isOpen ? undefined : turn} />
        <div className="card-drawer__written" id={`${id}paper`} data-details inert={!isOpen}>
          <StillKept talk={talk} />
          {isAsked && summary && <StillSays className="card-drawer__all" text={summary} isWhole />}
          <Leaves leaves={leaves} here={at} />
          {leaves.length > 1 && <LeafSteps at={at} all={leaves.length} onStep={setAt} />}
        </div>
      </div>
    </article>
  );
}
CardDrawer.list = 'cards-drawer';

/** Its film begins or ends, and the paper is elsewhere: it is there at once, and isn't seen on its way. A folded one,
    of which the film leaves an edge out only once it has come to its place, comes by light then. */
function arrive(card) {
  const paper = card.querySelector('.card-drawer__paper');
  [paper, card.querySelector('.card-drawer__written')].forEach((el) => el.getAnimations().forEach((way) => way.finish()));
  if (card.classList.contains('is-open')) return;
  paper.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: ms('--dur-bloom') + ms('--dur-quick'), easing: 'linear' });
}
