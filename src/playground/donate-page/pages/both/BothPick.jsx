import './both-pick.css';

/** A few short answers as words, the brush's line under the chosen one. label: what is chosen, read out;  items: [{ key, name }] */
export function BothPick({ label, items, chosen, onChoose, ...rest }) {
  return (
    <div className="both-pick" role="group" aria-label={label} {...rest}>
      {items.map(({ key, name }) => (
        <button key={key} type="button" className="both-pick__one t-highlight" aria-pressed={chosen === key} onClick={() => onChoose(key)}>
          <span className="both-pick__word">{name}</span>
        </button>
      ))}
    </div>
  );
}
