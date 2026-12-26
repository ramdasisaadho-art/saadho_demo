import { useCallback, useRef, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { useListGrown } from '#sections/Talks/more/useListGrown.js';
import { useColumns } from '#studies/talks/useColumns.js';
import './found-films.css';

/** How many "Show more talks" adds. */
const MORE = 12;

/**
 * What is found, as cards that stand alike, the likeliest first. Card: how one stands and opens, given { hit, talk, onTurn }:
 * onTurn() goes with whatever changes its height.
 * flows: what opens in a card makes room in its own column alone; the card beside it, and what is under that, stay
 * The rest are the props every design of what is found is given: src/sections/Talks/found/README.md
 */
export function FoundFilms({ Card, className, flows, answer: { list, total, subjects }, bare, within: inside, talk, most, showMore }) {
  const { words, subject } = useTalksContext();
  const within = useRef(null);
  const [turns, setTurns] = useState(0);
  const onTurn = useCallback(() => setTurns((n) => n + 1), []);
  const { older } = useListGrown(within, list.length);
  return (
    <section className={cx('found-films', 'arrive', className)}>
      <div className="found-films__head t-body-s">
        <h2 className="t-body-s">{total === 1 ? words.list.one : say(words.found.moment.talks, { n: total })}</h2>
        {!bare &&
          !inside &&
          subjects.slice(0, 3).map(({ key }) => {
            const { name, count, link } = subject(key);
            return (
              <a key={key} {...link}>
                {name} <span>{count}</span>
              </a>
            );
          })}
      </div>
      <TalkList className="found-films__list" ref={within}>
        {list.map((hit) => (
          <Card key={hit.id} hit={hit} talk={talk(hit.id)} onTurn={onTurn} />
        ))}
      </TalkList>
      {flows && <Columns list={within} turns={turns} />}
      {list.length < total && (
        <MoreLink
          label={words.list.more}
          onClick={() => {
            older();
            showMore(most + MORE);
          }}
        />
      )}
    </section>
  );
}

/** Columns that flow each on their own (useColumns), measured anew at every turn. */
function Columns({ list }) {
  useColumns(list);
  return null;
}

/** A design of what is found (README.md), of a way the card stands: Finds, for STUDIES.talks.found. */
export function findsAs(Card, className, { flows = false } = {}) {
  const Finds = (props) => <FoundFilms {...props} Card={Card} className={className} flows={flows} />;
  Finds.saysSubjects = true;
  // Whole rows, of two and of three
  Finds.few = () => 12;
  return Finds;
}
