/**
 * The subjects in the order of the five places (`places` in content/site/talks.yaml), for a list that is read down:
 * what is close stands close. `begins`: the first of its place, so there is room before it.
 * A topic no place names stands last.
 */
export function inPlaces(topics, places) {
  const placed = places.map((place) => place.subjects.map((key) => topics.find((topic) => topic.key === key)).filter(Boolean));
  const rest = topics.filter((topic) => !placed.flat().includes(topic));
  return [...placed, rest].flatMap((place, i) => place.map((topic, k) => ({ ...topic, begins: i > 0 && k === 0 })));
}
