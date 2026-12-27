import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { TabIcon } from './TabIcon.jsx';
import { useTabPress } from './useTabPress.js';
import './tabbar.css';
import './tab-coin.css';

/** The middle shortcut carries the coin when there's a middle, counting Menu. */
export const middleOf = (shortcuts) => (shortcuts.length % 2 === 0 ? shortcuts[shortcuts.length / 2] : undefined);

/** A real link or a disclosure button. Only the drawing moves, never the tap target. */
export function TabItem({ icon, coin, live, pages, current, children, ...props }) {
  const Item = props.href ? 'a' : 'button';
  const drawing = useRef(null);
  const press = useTabPress(drawing);
  return (
    <Item
      {...press}
      {...props}
      className={cx('tabbar__item', 't-label', coin && 'tabbar__item--coin', pages && 'tabbar__item--pages', live && 'is-live')}
      aria-current={current ? 'page' : undefined}
    >
      <TabIcon ref={drawing} name={icon} coin={coin} />
      <span className="tabbar__name">
        <span className="tabbar__label">{children}</span>
      </span>
    </Item>
  );
}
