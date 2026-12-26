import './found.css';

/** A part of what a search finds, under its small name; count: how many there are, at the line's end. */
export const FoundGroup = ({ name, count, children }) => (
  <section className="found arrive">
    <h2 className="found__name t-label">
      {name}
      {count !== undefined && <span className="found__count t-meta">{count}</span>}
    </h2>
    {children}
  </section>
);
