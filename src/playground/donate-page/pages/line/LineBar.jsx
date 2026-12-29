import { useRef } from 'react';
import { rupees } from '../../given/giving.js';
import { LineCause } from './LineCause.jsx';
import { LinePick } from './LinePick.jsx';
import './line-bar.css';

/** "One-Time Offering": where there is little room for it, its first word alone is seen. */
const tabName = (name) => ({ name: name.replace(/ .*/, ''), more: name.match(/ .*/)?.[0] });

/**
 * The line: what the offering goes to, once or each month, how much, and at its end the button (children). It lays itself by its own width: in a row,
 * in two, or on a phone as a small card. gift: useGift;  words: words.form;  down: LineCause
 * onOwn(button): leads to the field for an amount of one's own; the way there stands under the four, and bears the amount once there is one. Without it
 * there is none: the field is in sight
 */
export function LineBar({ gift, words, down, onCause = gift.setCause, onTab = gift.setTab, onOwn, children }) {
  const own = useRef(null);
  const hasOwn = gift.own !== '';
  return (
    <div className="line-bar">
      <div className="line-bar__in">
        <LineCause label={words.cause.label} causes={gift.causes} chosen={gift.cause} onChoose={onCause} down={down} />
        <LinePick className="line-bar__tabs" label={words.heading} as="column" role="t-meta" items={gift.tabs.map((tab) => ({ key: tab, ...tabName(words.tabs[tab]) }))} chosen={gift.tab} onChoose={onTab} />
        <div className="line-bar__much">
          <LinePick key={gift.tab} className="line-bar__amounts arrive" label={words.amount.label} items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))} chosen={gift.picked} onChoose={gift.pick} canTakeBack />
          {onOwn && (
            <LinePick ref={own} className="line-bar__own" label={words.amount.own} items={[{ key: 'own', name: hasOwn ? rupees(Number(gift.own)) : words.amount.own }]} chosen={hasOwn ? 'own' : null} onChoose={() => onOwn(own.current.querySelector('button'))} role={hasOwn ? 't-highlight' : 't-meta'} />
          )}
        </div>
        {children && <div className="line-bar__give">{children}</div>}
      </div>
    </div>
  );
}
