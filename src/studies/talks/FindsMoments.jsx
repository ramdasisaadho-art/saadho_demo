import { useRef } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say } from '#lib/talks/tell.js';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { FoundCard } from './FoundCard.jsx';
import './finds-moments.css';

/** How many "Show more talks" adds. */
const MORE = 12;

/**
 * What is found as films in one list, the likeliest first and large: each carries, on its picture or under its
 * title, the place it was found at (FoundCard.jsx). Its props: src/sections/Talks/found/README.md
 */
export function FindsMoments({ answer: { list, total, subjects }, bare, within: inside, talk, most, showMore }) {
  const { words, subject } = useTalksContext();
  const isPhone = useMediaQuery(ONE_COLUMN);
  const within = useRef(null);
  const { older } = useListGrown(within, list.length);
  return (
    <section className="finds-moments arrive">
      <div className="finds-moments__head t-body-s">
        <h2 className="t-body-s">{total === 1 ? words.list.one : say(words.found.moment.talks, { n: total })}</h2>
        {!bare && !inside && subjects.length > 0 && (
          <p className="finds-moments__subjects">
            <span className="visually-hidden">{words.search.subjects}: </span>
            {subjects.slice(0, isPhone ? 2 : 4).map(({ key }) => {
              const { name, count, link } = subject(key);
              return (
                <a key={key} {...link}>
                  {name} <span>{count}</span>
                </a>
              );
            })}
          </p>
        )}
      </div>
      <TalkList className="finds-moments__list" ref={within}>
        {list.map((hit, i) => (
          <FoundCard key={hit.id} hit={hit} talk={talk(hit.id)} form={isPhone ? 'row' : i ? 'film' : 'large'} />
        ))}
      </TalkList>
      {list.some(({ places }) => places.some(({ kind }) => kind === 'said')) && <p className="found__note t-meta">{words.search.saidNote}</p>}
      {list.length < total && (
        <MoreLink
          className="found__all"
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
// The large one, and whole rows of the others
FindsMoments.saysSubjects = true;
FindsMoments.few = (wide) => (wide ? 10 : 9);
