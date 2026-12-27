import { useLayoutEffect } from 'react';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { growFilm } from './growFilm.js';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from './MoreSign.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { saidAt } from '#sections/Talks/found/useFinds.js';
import { useFoundTalk } from './useFoundTalk.js';
import { Why } from './Why.jsx';
import './card-corner.css';

/**
 * The film leads, and under its title stands why it is here. Opened, the film draws back into its own corner, its
 * title comes to stand beside it, and where the film was lies a paper with everything that was found, as high as
 * the card was: nothing round it moves. A moment that is pressed brings the film back, and it plays from there; the
 * words under it are then those he is at. Opened again it plays on in its corner, over the list.
 * On a phone the film stands small beside its title, so that more than one is in sight, and grows to be watched; the
 * paper is higher than the card there, and what stands under it glides down.
 */
export function CardCorner(props) {
  const { talk } = props;
  const { words } = useTalksContext();
  const { finds, film, now, isOpen, isHere, id, view, turn, card, title, sign, told } = useFoundTalk({ ...props, change: turnOver, plays: growFilm, covers: true });
  const { ref } = card;

  // The film keeps to its corner as the window changes
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    const watch = new ResizeObserver(() => drawBack(ref.current));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [isOpen, ref]);

  return (
    <article className={cx('card-corner', 'arrive', isOpen && 'is-open', film.film.on && 'has-film')} {...card}>
      <span className="card-corner__sheet" />
      <div className="card-corner__film" data-settle="film">
        <div inert={isOpen}>
          <Film {...film} />
        </div>
        {isOpen && <button type="button" className="card-corner__back" tabIndex={-1} aria-hidden="true" onClick={turn} />}
      </div>
      <div className="card-corner__text" data-settle="words" inert={isOpen}>
        <FoundTitle {...title} />
      </div>
      <div className="card-corner__text card-corner__text--why" data-settle="more" inert={isOpen}>
        <Why why={now ? saidAt(now, words.found.at) : finds.why} id={`${id}why`} />
      </div>
      <div className="card-corner__foot">
        <FoundMeta talk={talk} className="card-corner__meta" />
        <MoreSign {...sign} />
      </div>
      {isHere && (
        <div className="card-corner__about" id={id} inert={!isOpen}>
          <FoundTitle {...title} className="card-corner__name" />
          <ToldInPlace className="card-corner__told" on={isOpen} view={view} comes {...told} />
        </div>
      )}
    </article>
  );
}

function turnOver(card, apply) {
  drawBack(card);
  makeRoomFor(card, apply, [card.querySelector('.card-corner__foot')]);
}

/** How small the film is in its corner, told to the card: how wide it is there is the CSS's to say. */
function drawBack(card) {
  const small = parseFloat(getComputedStyle(card).getPropertyValue('--small'));
  card.style.setProperty('--k', small / card.querySelector('.card-corner__film').offsetWidth);
}
