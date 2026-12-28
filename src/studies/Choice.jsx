import { cx } from '#lib/cx.js';
import { SetSample } from './icons/SetSample.jsx';

/**
 * One of several to choose from, in the studies' panel (study-panel.css).
 * option: { name, label, note?, preview?, set? } (choiceGroups.js);  among: the name all of them share;  words: what is said of it, if anything
 */
export function Choice({ option: { name, label, note, preview, set }, among, isOn, words, onChoose }) {
  return (
    <label className="tool__press study-panel__choice t-meta">
      <input type="radio" className="study-panel__radio" name={among} value={name} checked={isOn} onChange={onChoose} />
      {preview && <img className="study-panel__picture" src={preview} alt="" width="28" height="28" />}
      <span className="study-panel__name">{label}</span>
      {note && <span className="study-panel__note">{note}</span>}
      {set && <SetSample set={set} />}
      {words && <span className={cx('study-panel__words', !isOn && 'tool__quiet')}>{words}</span>}
    </label>
  );
}
