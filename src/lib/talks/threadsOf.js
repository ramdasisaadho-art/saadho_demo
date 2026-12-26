/* The threads a talk is strung on, for the end of its page: one for each of its subjects. */

/** Fewer talks than these are no thread: then both languages are strung together. */
const FEWEST = 5;

/**
 * For each of a talk's tags, all the talks on it, the oldest first, this one among them: in its own language, or in
 * both where that has too few. Those with enough in its own language come first, else as the talk names its tags; one
 * that has this talk alone is left out. None has this talk's words again, nor the same film twice. One he goes on in,
 * or that was chosen by hand to come next, is on each of them, right after this one: when a part of a longer talk was
 * published says little.
 * talks: as talksForPage gives them, newest first;  files: Map(id → what the talk's file says: fullTalk, copyOf)
 * chosen: of these talks, those that come next for more than their subject
 * Returns [{ key, talks: [{ id, title, published, seconds, language, subtitle }] }]: the subtitle ("Part 2") only where
 * two on the thread have one title, which it tells apart.
 */
export function threadsOf({ talk, talks, files, chosen }) {
  const { copyOf, fullTalk } = files.get(talk.id);
  const isAgain = ({ id }) => {
    const other = files.get(id);
    return id !== talk.id && (id === copyOf || other.copyOf === talk.id || id === fullTalk?.talk || other.fullTalk?.talk === talk.id);
  };
  const threads = talk.tags.map((key) => {
    const on = talks.filter((one) => one.tags.includes(key) && !isAgain(one) && !chosen.includes(one)).reverse();
    on.splice(on.indexOf(talk) + 1, 0, ...chosen);
    const all = on.filter((one) => one === talk || !on.some(({ id }) => id === files.get(one.id).copyOf));
    const own = all.filter((one) => one.language === talk.language || chosen.includes(one));
    const isOwn = own.length >= FEWEST;
    const strung = isOwn ? own : all;
    const isTwin = (one) => strung.some((other) => other !== one && other.title === one.title);
    return {
      key,
      isOwn,
      talks: strung.map((one) => {
        const { id, title, published, seconds, language, subtitle } = one;
        return { id, title, published, seconds, language, ...(subtitle && isTwin(one) && { subtitle }) };
      }),
    };
  });
  return threads
    .filter((thread) => thread.talks.length > 1)
    .sort((a, b) => b.isOwn - a.isOwn)
    .map(({ key, talks: beads }) => ({ key, talks: beads }));
}
