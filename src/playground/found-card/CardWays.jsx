import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Tabs } from '#components/Tabs.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { growFilm } from '#studies/talks/found/growFilm.js';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { nameOf, partsOf } from '#sections/Talks/found/FoundParts.jsx';
import { OneLine } from './OneLine.jsx';
import { bestOf } from '#sections/Talks/found/told.js';
import './card-ways.css';

/**
 * Under the title stands one line, the word in its middle and what is round it fading away. Opened, a row of words
 * comes out under it, one for each kind of thing that was found: Asked, Said 5, About, Subject. One of them is on show
 * at a time, the likeliest first, so there is never more than one thing to read. The film stays where it is.
 * On a phone the film stands small beside the title, so that four are in sight, and grows to be watched.
 */
export function CardWays(props) {
  const { talk } = props;
  const { words } = useTalksContext();
  const { finds, film, isOpen, isHere, id, card, title, sign, told } = useFoundTalk({ ...props, change: makeRoomFor, plays: growFilm });
  const { ways } = words.found.card;
  const best = bestOf(finds);
  const parts = partsOf(told);
  const [chosen, choose] = useState(null);
  const part = parts.find(({ kind }) => kind === (chosen ?? best.kind)) ?? parts[0];
  return (
    <article className={cx('card-ways', 'arrive', isOpen && 'is-open', film.film.on && 'has-film')} {...card}>
      <div className="card-ways__film" data-settle="film">
        <Film {...film} />
      </div>
      <div className="card-ways__name" data-settle="words">
        <FoundTitle {...title} role="t-highlight" />
        <FoundMeta talk={talk} className="card-ways__meta" />
      </div>
      <div className="card-ways__why" data-settle="more">
        <OneLine tells={best} id={`${id}why`} className="card-ways__line" />
        <MoreSign {...sign} more={0} />
      </div>
      {isHere && (
        <div className="card-ways__more" id={id} inert={!isOpen}>
          <Tabs
            className="card-ways__tabs"
            label={words.found.only}
            items={parts.map(({ kind, count }) => ({ id: kind, label: count > 1 ? `${ways[kind]} ${count}` : ways[kind] }))}
            value={part.kind}
            onChange={(kind) => makeRoomFor(card.ref.current, () => flushSync(() => choose(kind)))}
          >
            <div className="card-ways__part found-parts" key={part.kind}>
              {parts.length < 2 && <h4 className="found-parts__name t-meta">{nameOf(part, words)}</h4>}
              {part.tells}
            </div>
          </Tabs>
          <TalkOnward talk={talk} label={words.card.open} second />
        </div>
      )}
    </article>
  );
}
