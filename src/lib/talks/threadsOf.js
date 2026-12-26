/* The threads a talk is strung on, for the end of its page: one for each of its subjects. */

/** Fewer talks than these are no thread: then both languages are strung together. */
const FEWEST = 5;

/**
 * For each of a talk's tags, all the talks on it, the oldest first, this one among them: in its own language, or in
 * both where that has too few. Those with enough in its own language come first, else as the talk names its tags; one
 * that has this talk alone is left out. talks: as talksForPage gives them, newest first.
 * Returns [{ key, talks: [{ id, title, published, seconds, language }] }].
 */
export function threadsOf(talk, talks) {
  const threads = talk.tags.map((key) => {
    const all = talks.filter(({ tags }) => tags.includes(key)).reverse();
    const own = all.filter(({ language }) => language === talk.language);
    const isOwn = own.length >= FEWEST;
    return { key, isOwn, talks: (isOwn ? own : all).map(({ id, title, published, seconds, language }) => ({ id, title, published, seconds, language })) };
  });
  return threads
    .filter((thread) => thread.talks.length > 1)
    .sort((a, b) => b.isOwn - a.isOwn)
    .map(({ key, talks: strung }) => ({ key, talks: strung }));
}
