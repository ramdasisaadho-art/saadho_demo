/** A blessing in the words it is said in, each to stand by itself. One of a single letter, as “and” is in Hindi, goes with the next. */
export const wordsOf = (blessing) => blessing.split(/\s+(?<!\s\S\s+)/);
