import { endsSentence } from '../read/piecesOf.js';

/** A piece of a longer sentence says that it goes on: "and so it is," → "and so it is…". */
export const goesOn = (text) => (endsSentence(text) ? text : `${text.replace(/[\s,;:—–-]+$/, '')}…`);
