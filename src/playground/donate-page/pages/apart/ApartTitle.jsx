import './apart-title.css';

/** The page's own title: its first word very large and the rest under its end, as the Seva page has it; then the second voice, quietly. */
export function ApartTitle({ id, title, second }) {
  const [word, ...rest] = title.split(' ');
  return (
    <header className="apart-title">
      <h1 className="apart-title__name" id={id}>
        <span className="apart-title__word t-display">{word}</span>{' '}
        <span className="apart-title__rest t-title">{rest.join(' ')}</span>
      </h1>
      <p className="apart-title__second t-statement-m">{second}</p>
    </header>
  );
}
