import { useId, useState } from 'react';
import { SaveTalk } from '#components/talks/SaveTalk.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { LeafSteps } from '#studies/talks/still/LeafSteps.jsx';
import { Leaves } from '#studies/talks/still/Leaves.jsx';
import { StillFilm } from '#studies/talks/still/StillFilm.jsx';
import { StillName } from '#studies/talks/still/StillName.jsx';
import { StillSays } from '#studies/talks/still/StillSays.jsx';
import { StillTurn } from '#studies/talks/still/StillTurn.jsx';
import { useStillCard } from '#studies/talks/still/useStillCard.js';
import { questionsOf } from './StillQuestions.jsx';
import './card-leaf.css';

/**
 * The leaf turns. Two films in a row, each over its words; opened, the few lines under its name turn from what the talk
 * is about to what is asked in it, one question at a time. The place is as high as the longest of its leaves from the
 * start, so nothing on the page moves: neither the film nor its neighbour nor the row below.
 */
export function CardLeaf({ talk, isOpen, onTurn, soon }) {
  const { words } = useTalksContext();
  const id = useId();
  const { said, asked } = questionsOf(talk);
  const [at, setAt] = useState(0);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn: () => { onTurn(); if (!isOpen) setAt(0); } });
  // With nothing asked the leaf stays, and only what stands beside it comes
  const here = isOpen && asked.length ? at + 1 : 0;
  return (
    <article className={cx('card-leaf', isOpen && 'is-open')} ref={card} data-talk={talk.id} onKeyDown={onKeyDown}>
      <StillFilm talk={talk} soon={soon} />
      <StillName talk={talk}>
        <div className="card-leaf__comes" id={`${id}subjects`} data-details inert={!isOpen}>
          <TalkSubjects talk={talk} />
        </div>
        {asked.length > 1 && (
          <div className="card-leaf__comes card-leaf__steps" data-details inert={!isOpen}>
            <LeafSteps at={at} all={asked.length} onStep={setAt} />
          </div>
        )}
      </StillName>
      <Leaves
        id={`${id}leaves`}
        here={here}
        leaves={[said && <StillSays text={said} />, ...asked.map((question) => <TalkQuestion key={question} question={question} />)]}
      />
      <div className="card-leaf__foot">
        <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}subjects ${id}leaves`} onClick={turn} />
        <div className="card-leaf__comes t-meta" data-details inert={!isOpen}>
          {words.features.save && <SaveTalk talk={talk} />}
        </div>
        <TalkOnward talk={talk} label={words.card.open} second />
      </div>
    </article>
  );
}
CardLeaf.list = 'cards-leaf';
