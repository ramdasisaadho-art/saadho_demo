import { useCallback, useRef, useState } from 'react';
import { TalkList } from '#components/talks/TalkList.jsx';
import { cx } from '#lib/cx.js';
import { useColumns } from '../useColumns.js';
import { FindsFoot, FindsHead } from './FindsHead.jsx';
import { useSteady } from '#sections/Talks/found/useSteady.js';
import { useStillKeys } from '#sections/Talks/found/useStillKeys.js';
import './found-films.css';

/**
 * What is found, as cards that stand alike, the likeliest first.
 * Card:  how one stands and opens, given { hit, talk, asked, onTurn, onFilm } and what `gives` holds.
 *        onTurn() goes with whatever changes its height;  onFilm(id, on): its film is there, or no longer
 * gives: more for each card, all the same
 * flows: what opens in a card makes room in its own column alone; the card beside it, and what is under that, stay
 * inside: a ref to the list, if it is needed
 * The rest are the props every design of what is found is given: src/sections/Talks/found/README.md
 */
export function FoundFilms({ Card, gives, className, flows, inside, children, ...found }) {
  const { talk } = found;
  const { list, asked } = useSteady(found.answer);
  const own = useRef(null);
  const cards = inside ?? own;
  const [turns, setTurns] = useState(0);
  const onTurn = useCallback(() => setTurns((n) => n + 1), []);
  const [playing, setPlaying] = useState(null);
  const onFilm = useCallback((id, on) => setPlaying((now) => (on ? id : now === id ? null : now)), []);
  const keyOf = useStillKeys(list, playing);
  return (
    <section className={cx('found-films found-ink arrive', className)}>
      <FindsHead {...found} />
      <TalkList className="found-films__list" ref={cards}>
        {list.map((hit) => (
          <Card key={keyOf(hit.id)} hit={hit} talk={talk(hit.id)} asked={asked} onTurn={onTurn} onFilm={onFilm} {...gives} />
        ))}
      </TalkList>
      {flows && <Columns list={cards} turns={turns} />}
      <FindsFoot {...found} inside={cards} />
      {children}
    </section>
  );
}

/** Columns that flow each on their own (useColumns), measured anew at every turn. */
function Columns({ list }) {
  useColumns(list);
  return null;
}
