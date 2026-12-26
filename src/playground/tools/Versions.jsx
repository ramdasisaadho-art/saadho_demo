import { ALL, say } from './look.js';
import './choices.css';

/**
 * A piece's versions, over it. With all of them side by side a press shows that one alone, large; a press on another
 * then puts it beside, to compare the two, and a second press takes one away.
 * isOne: it has a screen of its own, where each would lie over the other: one at a time
 */
export function Versions({ look, isOne }) {
  const { versions, shown, ownVersion } = look;
  const names = versions.filter((name) => name !== ALL);
  const isAll = shown.length === names.length;
  const show = (some) => say('version', !some.length || some.length === names.length ? ALL : some.join(','), ownVersion);
  const press = (name) => {
    if (isAll || isOne) show([name]);
    else show(shown.includes(name) ? shown.filter((one) => one !== name) : [...shown, name]);
  };
  return (
    <div className="choices" role="group" aria-label="Versions">
      <div className="choices__row">
        <button type="button" className="tool__press choices__one t-meta" aria-pressed={isAll} onClick={() => show([])}>all versions</button>
        {names.map((name) => (
          <button key={name} type="button" className="tool__press choices__one t-meta" aria-pressed={!isAll && shown.includes(name)} onClick={() => press(name)}>
            {name}
          </button>
        ))}
        {!isAll && !isOne && shown.length === 1 && <span className="choices__hint t-meta tool__quiet">Press another to compare</span>}
      </div>
    </div>
  );
}
