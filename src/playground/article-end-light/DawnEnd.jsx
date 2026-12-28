import { Says } from '../tools/shared/article-end/Ending.jsx';
import { wordsOf } from '../tools/shared/article-end/wordsOf.js';
import { Light, LitEnding } from './LitEnding.jsx';
import './dawn-end.css';

/** From one word to the next, ms. */
const BREATH = 700;

/** The paper grows light across the whole page, as before sunrise, and the last words are breathed into it, one line. */
export function DawnEnd({ signed, ...given }) {
  const said = signed?.blessing ? wordsOf(signed.blessing) : [];
  return (
    <LitEnding {...given} className="dawn-end">
      <Light className="dawn-end__sky" />
      <p className="dawn-end__line t-title">
        {/* (The spaces are for who hears or copies it) */}
        {said.map((word, i) => [i > 0 && ' ', <Says key={word} at={700 + i * BREATH} className="dawn-end__word">{word}</Says>])}
        {signed?.name && [' ', <Says key="name" at={700 + said.length * BREATH} className="dawn-end__word dawn-end__name">{signed.name}</Says>]}
      </p>
    </LitEnding>
  );
}
