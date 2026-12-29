import { SwipeButton } from '../../given/SwipeButton.jsx';
import './cards-steps.css';

/** Under a row one swipes: how many there are and which is in front, and "Swipe →", which brings the next. row: useRow */
export function CardsSteps({ row, count, label }) {
  return (
    <div className="dana-cards-steps">
      <span className="dana-cards-steps__beads" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <span key={i} className="dana-cards-steps__bead" data-on={i === row.at || undefined} />)}
      </span>
      <SwipeButton label={label} onClick={() => row.go(row.at + 1)} />
    </div>
  );
}
