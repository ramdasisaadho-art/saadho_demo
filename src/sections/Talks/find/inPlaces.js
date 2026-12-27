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
