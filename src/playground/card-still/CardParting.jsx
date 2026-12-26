import { useId } from 'react';
import { TalkOpen } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { StillFilm } from '#studies/talks/still/StillFilm.jsx';
import { StillKept } from '#studies/talks/still/StillKept.jsx';
import { StillName } from '#studies/talks/still/StillName.jsx';
import { StillSays } from '#studies/talks/still/StillSays.jsx';
import { StillTurn } from '#studies/talks/still/StillTurn.jsx';
import { useStillCard } from '#studies/talks/still/useStillCard.js';
import { part } from './part.js';
import { questionsOf, StillQuestions } from './StillQuestions.jsx';
import { Unrolls } from './Unrolls.jsx';
import './card-parting.css';

/**
 * The words part. They rest beside the film, together at its middle; opened, the name goes up to the film's head and
 * the ways down to its foot, and what is asked is uncovered between them, as wide as they have parted.
 * There is room for one question, and so the film's height is nearly the card's; more are on the talk's page.
 * With nothing asked nothing parts. Under the film come its subjects and Save.
 */
export function CardParting({ talk, isOpen, onTurn, soon }) {
  const id = useId();
  const shown = questionsOf(talk, 1);
  const isAsked = shown.first.length > 0;
  const { card, button, turn, onKeyDown } = useStillCard({
    isOpen,
    onTurn,
    parts: ['.still-name', '.still-says', '.card-parting__foot'],
    beside: isAsked ? (el) => part(el.querySelector('.card-parting__between'), el.querySelector('.card-parting__foot')) : undefined,
  });
  return (
    <article className={cx('card-parting', isOpen && 'is-open', isAsked && 'is-asked')} ref={card} data-talk={talk.id} onKeyDown={onKeyDown}>
      <StillFilm talk={talk} soon={soon} />
      <div className="card-parting__words">
        <StillName talk={talk} />
        {shown.said && <StillSays text={shown.said} isOpen={isOpen} />}
        {isAsked && (
          <div className="card-parting__between" id={`${id}asked`} data-details inert={!isOpen}>
            <StillQuestions talk={talk} shown={shown} />
          </div>
        )}
        <div className="card-parting__foot">
          <TalkOpen talk={talk} />
          <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}kept${isAsked ? ` ${id}asked` : ''}`} onClick={turn} />
        </div>
      </div>
      <Unrolls className="card-parting__kept" isOpen={isOpen} id={`${id}kept`}>
        <StillKept talk={talk} />
      </Unrolls>
    </article>
  );
}
CardParting.list = 'cards-parting';
