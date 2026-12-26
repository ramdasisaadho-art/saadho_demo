import { ALL, say } from './look.js';
import './choices.css';

/**
 * A piece's versions. Of what fills a page a press shows another in the same place. Smaller ones stand all together: a
 * press shows one alone, a press on another then puts it beside, to compare the two, and a second press takes one away.
 */
export function Versions({ look }) {
  const { versions, shown, ownVersion, isOne } = look;
  const names = versions.filter((name) => name !== ALL);
  const isAll = shown.length === names.length;
  const show = (some) => say('version', !some.length || some.length === names.length ? ALL : some.join(','), ownVersion);
  const press = (name) => {
    if (isAll || isOne) show([name]);
    else show(shown.includes(name) ? shown.filter((one) => one !== name) : [...shown, name]);
  };
  return (
    <div className="choices" role="group" aria-label="Versions">
      <p className="choices__label t-meta tool__quiet">Version</p>
      <div className="choices__row">
        {names.map((name) => (
          <button key={name} type="button" className="tool__press choices__one t-meta" aria-pressed={!isAll && shown.includes(name)} onClick={() => press(name)}>
            {name}
          </button>
        ))}
        <button type="button" className="tool__press choices__one t-meta" aria-pressed={isAll} onClick={() => show([])}>all</button>
        {!isAll && !isOne && shown.length === 1 && <span className="choices__hint t-meta tool__quiet">Press another to compare</span>}
      </div>
    </div>
  );
}
