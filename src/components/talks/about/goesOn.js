/* TODO(code, low): what ends a sentence is written in seven expressions that differ by a sign: components/talks/read/{piecesOf.js, useSentences.js (knows no ॥)}, studies/talk/{paragraphsOf.js,
   passages.js, sentencesOf.js}, scripts/talks/lines.js. One endsSentence(text) in lib/talks/tell.js, so that a text is cut alike wherever it is. */
/** A piece of a longer sentence says that it goes on: "and so it is," → "and so it is…". */
export const goesOn = (text) => (/[.?!।॥…]["”’)\]]*$/.test(text) ? text : `${text.replace(/[\s,;:—–-]+$/, '')}…`);
