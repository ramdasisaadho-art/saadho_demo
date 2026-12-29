import { rupees } from '../../given/giving.js';
import { LineCause } from './LineCause.jsx';
import { LinePick } from './LinePick.jsx';
import './line-bar.css';

/** "One-Time Offering": where there is little room for it, its first word alone is seen. */
const tabName = (name) => ({ name: name.replace(/ .*/, ''), more: name.match(/ .*/)?.[0] });

/**
 * The line: what the offering goes to, once or each month, how much, and at its end the button (children). It lays itself by its own width: in a row,
 * in two, or on a phone as a small card. gift: useGift;  words: words.form;  down: LineCause
 */
export function LineBar({ gift, words, down, onCause = gift.setCause, onTab = gift.setTab, children }) {
  return (
    <div className="line-bar">
      <div className="line-bar__in">
        <LineCause label={words.cause.label} causes={gift.causes} chosen={gift.cause} onChoose={onCause} down={down} />
        <LinePick className="line-bar__tabs" label={words.heading} as="column" role="t-meta" items={gift.tabs.map((tab) => ({ key: tab, ...tabName(words.tabs[tab]) }))} chosen={gift.tab} onChoose={onTab} />
        <LinePick key={gift.tab} className="line-bar__amounts arrive" label={words.amount.label} items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))} chosen={gift.picked} onChoose={gift.pick} canTakeBack />
        {children && <div className="line-bar__give">{children}</div>}
      </div>
    </div>
  );
}
