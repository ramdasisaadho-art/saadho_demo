import './open-fold.css';

/** What is asked only after an answer: it opens in its place, and folds away again. Folded, nobody comes to it. */
export const OpenFold = ({ isOpen, children }) => (
  <div className="dana-open-fold" data-open={isOpen || undefined} inert={!isOpen}>
    <div className="dana-open-fold__in">{children}</div>
  </div>
);
