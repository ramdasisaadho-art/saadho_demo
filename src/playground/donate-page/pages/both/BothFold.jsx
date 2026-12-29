import './both-fold.css';

/** What a press opens in its place, and folds away again. Folded, nobody comes to it; without script it is open. */
export function BothFold({ id, isOpen, children }) {
  return (
    <div className="both-fold" id={id} data-open={isOpen || undefined} inert={!isOpen}>
      <div className="both-fold__in">{children}</div>
    </div>
  );
}
