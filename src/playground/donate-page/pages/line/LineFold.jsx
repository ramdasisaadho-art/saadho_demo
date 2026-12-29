import './line-fold.css';

/** What is asked only after an answer: it opens in its place, and folds away again. Folded, nobody comes to it. */
export function LineFold({ isOpen, children }) {
  return (
    <div className="line-fold" data-open={isOpen || undefined} inert={!isOpen}>
      <div className="line-fold__in">{children}</div>
    </div>
  );
}
