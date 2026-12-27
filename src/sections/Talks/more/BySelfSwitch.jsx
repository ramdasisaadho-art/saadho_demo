import './by-self-switch.css';

/**
 * Whether more talks come by themselves: a small switch and its words, the same whether it is on or off.
 * isOn, set(boolean);  words: src/sections/Talks/more/README.md
 */
export const BySelfSwitch = ({ isOn, set, words }) => (
  <button type="button" role="switch" aria-checked={isOn} className="by-self-switch t-meta" onClick={() => set(!isOn)}>
    <span className="by-self-switch__track" />
    {words.foot.bySelf}
  </button>
);
