import { takeEach, useTaken } from './opening.js';
import './start-calm.css';

/** Some two dozen words grow calm; of a short paragraph two thirds. */
const take = takeEach((all) => Math.min(26, Math.round(all * 0.66)));

/** It begins in a full voice, and each word is a little quieter than the one before, until it is the text's own. */
export function StartCalm({ paragraph }) {
  useTaken(paragraph, 'start-calm', take);
  return null;
}
