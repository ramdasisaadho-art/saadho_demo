/** Words read in a minute: what is said of an article is how long it takes at this pace. */
const WORDS_A_MINUTE = 200;

/**
 * Whole minutes to read an article's words (its file after the front matter): its words counted, not its Markdown or its tags,
 * at least 1.
 */
export const readingMinutes = (body = '') => {
  const words = body
    .replace(/<\/?Quote>|<Photo[^>]*\/>/g, ' ')
    .replace(/\]\([^)]*\)/g, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_A_MINUTE));
};
