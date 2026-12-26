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
