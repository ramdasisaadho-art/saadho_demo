/* The talks closest to one, for the end of its page. */

/** What the same language is worth beside a shared subject: enough to choose between two that are as close. */
const SAME_LANGUAGE = 0.5;

/**
 * The `most` talks that share the most with this one: its tags, then its topics, a rare one more than one that is
 * on every other talk. Among equals, the one published nearest to it. talks: as talksForPage gives them.
 */
export function closeTo(talk, talks, most = 3) {
  const worth = new Map();
  const worthOf = (kind, key) => {
    const name = `${kind} ${key}`;
    if (!worth.has(name)) worth.set(name, Math.log(talks.length / talks.filter((one) => one[kind].includes(key)).length));
    return worth.get(name);
  };
  const shared = (one, kind) => talk[kind].filter((key) => one[kind].includes(key)).reduce((sum, key) => sum + worthOf(kind, key), 0);
  const apart = (one) => Math.abs(+new Date(one.published) - +new Date(talk.published));
  return talks
    .filter(({ id }) => id !== talk.id)
    .map((one) => ({ one, near: shared(one, 'tags') + shared(one, 'topics') / 2 + (one.language === talk.language ? SAME_LANGUAGE : 0) }))
    .sort((a, b) => b.near - a.near || apart(a.one) - apart(b.one))
    .slice(0, most)
    .map(({ one }) => one);
}
