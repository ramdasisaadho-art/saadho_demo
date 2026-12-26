import { useId } from 'react';
import { TalkOpen } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { StillFilm } from '#studies/talks/still/StillFilm.jsx';
import { StillKept } from '#studies/talks/still/StillKept.jsx';
import { StillName } from '#studies/talks/still/StillName.jsx';
import { StillSays } from '#studies/talks/still/StillSays.jsx';
import { StillTurn } from '#studies/talks/still/StillTurn.jsx';
import { useStillCard } from '#studies/talks/still/useStillCard.js';
import { questionsOf, StillQuestions } from './StillQuestions.jsx';
import { Unrolls } from './Unrolls.jsx';
import './card-line.css';

/**
 * A line is drawn. The film is large, and its words stand at its foot; opened, the brush draws a line from "Details"
 * along under the film to its end, and the questions come to light under it as it passes, side by side.
 */
export function CardLine({ talk, isOpen, onTurn, soon }) {
  const id = useId();
  const shown = questionsOf(talk);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn, parts: ['.card-line__foot'] });
  return (
    <article className={cx('card-line', isOpen && 'is-open')} ref={card} data-talk={talk.id} onKeyDown={onKeyDown}>
      <StillFilm talk={talk} soon={soon} />
      <div className="card-line__words">
        <StillName talk={talk} isApart />
        {shown.said && <StillSays text={shown.said} isOpen={isOpen} />}
        <div className="card-line__foot">
          <TalkOpen talk={talk} />
          <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}hangs`} onClick={turn} />
        </div>
      </div>
      <Unrolls className="card-line__hangs" isOpen={isOpen} id={`${id}hangs`}>
        <span className="card-line__stroke" aria-hidden="true" />
        <StillQuestions talk={talk} shown={shown} />
        <StillKept talk={talk} />
      </Unrolls>
    </article>
  );
}
CardLine.list = 'cards-line';
