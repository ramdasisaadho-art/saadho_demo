import './warm-pick.css';

/** A few short answers side by side, a wash of gold on the chosen one: how much, and for how long. items: [{ key, name }] */
export function WarmPick({ label, items, chosen, onChoose, describedBy }) {
  return (
    <div className="warm-pick" role="group" aria-label={label} aria-describedby={describedBy}>
      {items.map(({ key, name }) => (
        <button key={key} type="button" className="warm-pick__one t-statement-xs" aria-pressed={chosen === key} onClick={() => onChoose(key)}>{name}</button>
      ))}
    </div>
  );
}
