import { useMemo } from 'react';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import './faces-doors.css';

/** Each topic's newest film that no topic before it has. */
function filmsFor(topics, talks) {
  const taken = new Set();
  return new Map(
    topics.map(({ key }) => {
      const film = talks.find((talk) => talk.topics[0] === key && !taken.has(talk.id)) ?? talks.find((talk) => talk.topics.includes(key));
      taken.add(film?.id);
      return [key, film];
    }),
  );
}

/** The topics as films, each a door: pressed, what is in it stands on its darkened picture. */
export function FacesDoors({ data, open, show, chosen, choose }) {
  const topics = useMemo(() => data.places.flatMap((place) => place.topics), [data]);
  const films = useMemo(() => filmsFor(topics, data.every), [topics, data.every]);
  return (
    <ul className="faces-doors">
      {topics.map((topic) => {
        const isOpen = open === topic.key;
        const film = films.get(topic.key);
        return (
          <li key={topic.key} className={cx('faces-doors__one', isOpen && 'is-open', (topic.key === chosen || topic.tags.some(({ key }) => key === chosen)) && 'is-on')}>
            <div className="faces-doors__picture">
              {film && <TalkStill talk={film} />}
              <ul className={cx('faces-doors__words t-body-s', topic.tags.some(({ name }) => name.length > 20) && 'is-long')} inert={!isOpen}>
                {topic.tags.map((tag) => (
                  <li key={tag.key}>
                    <button type="button" aria-current={tag.key === chosen ? 'true' : undefined} onClick={() => choose(tag.key)}>{tag.name}</button>
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" className="faces-doors__name t-statement-s" aria-expanded={isOpen} onClick={() => (isOpen ? choose(topic.key) : show(topic.key))}>
              {topic.name}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
