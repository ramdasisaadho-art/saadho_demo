import { StepButton } from '#components/StepButton.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { say } from '#lib/talks/tell.js';
import './leaf-steps.css';

/* Read aloud. Drafts, for content/site/talks.yaml once a card with them is picked */
const DRAFT = { back: 'The question before', on: 'The next question' };

/** From one question to the next, and which of all is on show. */
export function LeafSteps({ at, all, onStep }) {
  const { words } = useTalksContext();
  return (
    <div className="leaf-steps">
      <StepButton dir={-1} label={DRAFT.back} disabled={at === 0} onClick={() => onStep(at - 1)} />
      <span className="leaf-steps__at t-meta" aria-live="polite">
        {say(words.list.shown, { n: at + 1, all })}
      </span>
      <StepButton dir={1} label={DRAFT.on} disabled={at === all - 1} onClick={() => onStep(at + 1)} />
    </div>
  );
}
