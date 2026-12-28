import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import { wordsOf } from '../tools/shared/article-end/wordsOf.js';
import './down-steps.css';

/** From one step to the next, ms. */
const STEP = 600;

/** Each word a step lower and further in than the one before, from the text's one edge to its other; the last step is the name. */
export function DownSteps({ signed, ...given }) {
  const said = signed?.blessing ? wordsOf(signed.blessing) : [];
  const steps = [...said, signed?.name].filter(Boolean);
  return (
    <Ending {...given} className="down-steps">
      <p className="down-steps__words">
        {steps.map((words, i) => [
          i > 0 && ' ',
          <Says key={words} at={200 + i * STEP} as="t-title" className={i < said.length ? 'down-steps__step' : 'down-steps__step down-steps__step--name'}>{words}</Says>,
        ])}
      </p>
    </Ending>
  );
}
