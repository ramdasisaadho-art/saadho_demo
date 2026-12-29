import './dawn-fold.css';

/** What is asked only after an answer: it unfolds under it, and folds away again. Folded, nobody comes to it. */
export function DawnFold({ isOpen, children }) {
  return (
    <div className="dawn-fold" data-open={isOpen || undefined} inert={!isOpen}>
      <div className="dawn-fold__in">{children}</div>
    </div>
  );
}
