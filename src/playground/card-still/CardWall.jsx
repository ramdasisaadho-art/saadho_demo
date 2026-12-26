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
import './card-wall.css';

/**
 * A wall of films, two in a row, with only their names. Opened, a paper comes down from under the film, behind its name,
 * and spreads under the whole row: all that is said of the talk is on it. The row stays, and what is under it makes room.
 * The two are children of the list: the paper takes a row of its own there, under its film's.
 */
export function CardWall({ talk, isOpen, onTurn, soon }) {
  const id = useId();
  const shown = questionsOf(talk);
  const { card, button, turn, onKeyDown } = useStillCard({ isOpen, onTurn });
  return (
    <>
      <article className={cx('card-wall', isOpen && 'is-open')} ref={card} data-talk={talk.id} onKeyDown={onKeyDown}>
        <StillFilm talk={talk} soon={soon} />
        <StillName talk={talk}>
          <StillTurn talk={talk} ref={button} isOpen={isOpen} controls={`${id}paper`} onClick={turn} />
        </StillName>
      </article>
      <Unrolls className="wall-paper" isOpen={isOpen} id={`${id}paper`} role="group" aria-label={talk.title} onKeyDown={onKeyDown}>
        <div className={cx('wall-paper__sheet', shown.first.length > 0 && 'is-asked')}>
          <div className="wall-paper__about">
            {shown.said && <StillSays text={shown.said} />}
            <StillKept talk={talk} />
            <TalkOpen talk={talk} />
          </div>
          <StillQuestions talk={talk} shown={shown} />
        </div>
      </Unrolls>
    </>
  );
}
CardWall.list = 'cards-wall';
