import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import './still-turn.css';

/** "Details": opens a card, and folds it. controls: the id of what it opens */
export function StillTurn({ talk, isOpen, controls, onClick, ref }) {
  const { words } = useTalksContext();
  return (
    <button type="button" className="still-turn t-meta" ref={ref} aria-expanded={isOpen} aria-controls={controls} onClick={onClick}>
      <LinesIcon />
      {words.card.details}
      <span className="visually-hidden">
        {' '}
        {words.card.detailsOf}: {talk.title}
      </span>
    </button>
  );
}
