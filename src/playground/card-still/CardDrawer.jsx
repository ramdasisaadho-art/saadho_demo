import { useId, useState } from 'react';
import { TalkOpen, TalkQuestion } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { LeafSteps } from './LeafSteps.jsx';
import { Leaves } from './Leaves.jsx';
import { questionsOf } from './StillQuestions.jsx';
import { StillFilm } from './StillFilm.jsx';
import { StillKept } from './StillKept.jsx';
import { StillName } from './StillName.jsx';
import { StillSays } from './StillSays.jsx';
import { StillTurn } from './StillTurn.jsx';
import { useStillCard } from './useStillCard.js';
import './card-drawer.css';

/**
 * A drawer. The film lies on a paper of which only the edge is seen; opened, the paper slides out from under it over the
 * summary, with what is asked written on it. The name and the ways lie over the paper and stay where they are, and the
 * room is there from the start: nothing else on the page moves. The films stand by turns on the left and on the right.
 */
export function CardDrawer({ talk, isOpen, onTurn, soon }) {
  const id = useId();
  const { said, asked } = questionsOf(talk);
  const [at, setAt] = useState(0);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn });
  // With nothing asked the summary is on the paper too
  const leaves = asked.length ? asked.map((question) => <TalkQuestion key={question} question={question} />) : [<StillSays key="says" text={said} />];
  return (
    <article className={cx('card-drawer', isOpen && 'is-open')} ref={card} data-talk={talk.id} onKeyDown={onKeyDown}>
      <StillFilm talk={talk} soon={soon} />
      <div className="card-drawer__side">
        <StillName talk={talk}>
          {asked.length > 1 && (
            <div className="card-drawer__steps" data-details inert={!isOpen}>
              <LeafSteps at={at} all={asked.length} onStep={setAt} />
            </div>
          )}
        </StillName>
        {said && <StillSays text={said} aria-hidden={isOpen || undefined} />}
        <div className="card-drawer__slot card-drawer__slot--paper" aria-hidden="true">
          <div className="card-drawer__slides" />
        </div>
        <div className="card-drawer__slot" id={`${id}paper`} data-details inert={!isOpen}>
          <div className="card-drawer__slides">
            <Leaves leaves={leaves} here={at} />
            <StillKept talk={talk} />
          </div>
        </div>
        <div className="card-drawer__foot">
          <TalkOpen talk={talk} />
          <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}paper`} onClick={turn} />
        </div>
      </div>
    </article>
  );
}
CardDrawer.list = 'cards-drawer';
