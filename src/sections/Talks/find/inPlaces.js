import { isPlainClick } from '#lib/links.js';

/**
 * The five places with their topics in them, to be opened one at a time (PlaceDoors). One that no place names stands in
 * the first.
 * places: `places` in content/site/talks.yaml.  Returns [{ name, hint, topics }]
 */
export function byPlace(topics, places) {
  const placed = new Set(places.flatMap(({ subjects }) => subjects));
  const all = new Map(topics.map((topic) => [topic.key, topic]));
  return places.map(({ name, hint, subjects }, i) => ({
    name,
    hint,
    topics: [...subjects.flatMap((key) => all.get(key) ?? []), ...(i ? [] : topics.filter(({ key }) => !placed.has(key)))],
  }));
}

/** The same with every topic and subject put through `change`, as for a link that does something else too (`pressed`). */
export const placesWith = (topics, places, change) =>
  byPlace(topics, places).map((place) => ({ ...place, topics: place.topics.map((topic) => ({ ...change(topic), tags: topic.tags.map(change) })) }));

/** A subject whose plain press is `act(e)`. Any other (a new tab) is the browser's, as ever. */
export const pressed = (subject, act) => ({
  ...subject,
  link: {
    ...subject.link,
    onClick: (e) => {
      if (isPlainClick(e)) act(e);
    },
  },
});

/**
 * The topics place by place, for a list that is read down: what is close stands close. The first of each place says
 * `begins`: there is room over it. One that no place names stands last.
 * places: the keys of each, [[key, …], …]
 */
export function inPlaces(topics, places) {
  const all = new Map(topics.map((topic) => [topic.key, topic]));
  const groups = places.map((keys) => keys.flatMap((key) => all.get(key) ?? []));
  const placed = new Set(groups.flat());
  return [...groups, topics.filter((topic) => !placed.has(topic))].flatMap((group) => group.map((topic, i) => ({ ...topic, begins: !i })));
}
