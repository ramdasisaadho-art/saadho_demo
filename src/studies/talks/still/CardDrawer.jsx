import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOpen, TalkQuestion } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { useGrowingFilm } from '../useGrowingFilm.js';
import { beginOf } from './beginOf.js';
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
 * The paper's own part in the card's turn (useStillCard). Under the film the card may be shorter at once as it folds:
 * its paper keeps the height it goes away with (--paper-h). Beside the film it waits a little lower than the film is,
 * and grows to the height of what it carries as it comes (--paper-grows). In px: Safari can't go from cqw to a %.
 */
function turnPaper(card) {
  const paper = card.querySelector('.card-drawer__paper');
  const seen = heightOf(paper);
  growing.get(paper)?.cancel();
  const laid = heightOf(paper);
  card.style.setProperty('--paper-h', `${laid}px`);
  return ({ pace }) => {
    const to = heightOf(paper);
    if (!getComputedStyle(paper).getPropertyValue('--paper-grows') || Math.abs(seen - to) < 1) return;
    // Turned halfway it has as much of the time as of the way, as CSS turns a transition
    const part = Math.min(1, Math.abs((seen - to) / (laid - to)) || 1);
    growing.set(paper, paper.animate({ height: [`${seen}px`, `${to}px`] }, { ...pace, duration: pace.duration * part }));
  };
}

/**
 * A drawer. The film lies on a sheet of paper of which only the edge is seen; opened, the paper slides out from under
 * it over the summary, with what is asked written on it. The film, the name and the two ways lie over the paper and
 * stay where they are.
 *
 * Beside its film (a laptop) the paper has its room from the start, and nothing else on the page moves. Under it (a phone;
 * a tablet, where the film is as wide as the list; any film that plays) it comes down, and what is under the card makes
 * room for as much as it is longer than the summary.
 *
 * At rest the card says one thing: the summary, which is short where there is a question to read; else its first
 * sentence, and all of it is on the paper.
 *
 * isRight: beside its film the words are on the left
 * isLarge: the newest: the same card, with more of the row for its film
 */
export function CardDrawer({ talk, isOpen, onTurn, soon, isRight, isLarge }) {
  const { words } = useTalksContext();
  const id = useId();
  const { summary, questions = [] } = talk;
  const [at, setAt] = useState(0);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn, parts: ['.card-drawer__foot'], beside: turnPaper });
  const { film, ...place } = useGrowingFilm(talk, card, { placed: () => arrive(card.current) });
  const from = film.on ? 0 : place.from;

  const isAsked = questions.length > 0;
  const said = isAsked ? (summary ?? `${words.card.asked}: ${beginOf(questions[0])}`) : summary && beginOf(summary);
  const leaves = isAsked ? questions.map((question) => <TalkQuestion key={question} question={question} />) : [summary && <StillSays key="says" text={summary} isWhole />];
  return (
    <article
      className={cx('card-drawer', isLarge && 'card-drawer--large', isRight && 'card-drawer--right', isOpen && 'is-open', film.on && 'has-film')}
      ref={card}
      data-talk={talk.id}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !isOpen && film.on) {
          e.stopPropagation();
          film.stop();
        } else onKeyDown(e);
      }}
    >
      <StillFilm {...place} film={film} soon={soon} />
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
          <Leaves leaves={leaves} here={at} />
          {leaves.length > 1 && <LeafSteps at={at} all={leaves.length} onStep={setAt} />}
        </div>
      </div>
    </article>
  );
}
CardDrawer.list = 'cards-drawer';

/** Its film begins or ends, and the paper is elsewhere: it is there at once, and isn't seen on its way. */
const arrive = (card) => card.querySelectorAll('.card-drawer__paper, .card-drawer__written').forEach((el) => el.getAnimations().forEach((way) => way.finish()));
