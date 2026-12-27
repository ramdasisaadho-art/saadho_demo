import { parse } from 'yaml';
import navigation from '/content/site/navigation.yaml?raw';
import { cx } from '#lib/cx.js';
import { middleOf, TabItem } from '#nav/tabbar/TabItem.jsx';
import { GROUNDS } from '../tools/grounds.js';
import './piece.css';

// Use the site's actual shortcuts but let links select a page here so you can try each in turn.
const { sections, tabBar, menu } = parse(navigation);
const shortcuts = tabBar.map((t) => ({ ...sections.find((s) => s.key === t.section), ...t }));
const middle = middleOf(shortcuts);
const states = { rest: {}, pressed: { held: middle ?? shortcuts[0] } };
const ways = [['rest', 'pressed'], ['pressed', 'rest']];
for (const { key, items } of shortcuts) {
  states[key] = { current: key };
  ways.push(['rest', key]);
  if (items?.length) {
    const open = `${key} open`;
    states[open] = { current: key, open: key };
    ways.push(['rest', open], [open, 'rest'], [key, open], [open, key]);
    if (key === middle?.key) ways.push(['pressed', open]);
  }
}
states.menu = { menuOpen: true };
ways.push(['rest', 'menu'], ['menu', 'rest']);

function Bar({ current, open, held, menuOpen = false, go, on }) {
  const { isDark, picture } = GROUNDS[on];
  return (
    <div className={cx('tabbar', 'tab-piece', !menuOpen && 'is-shown', isDark && 'tabbar--dark', picture && 'tabbar--deep', open && 'is-tray-open')}>
      {shortcuts.map((tab) => {
        const pages = Boolean(tab.items?.length);
        return (
          <TabItem
            key={tab.key}
            icon={tab.icon}
            coin={tab === middle}
            current={current === tab.key}
            pages={pages}
            {...(held === tab && { 'data-pressed': true })}
            aria-expanded={pages ? open === tab.key : undefined}
            onClick={() => go(pages && open !== tab.key ? `${tab.key} open` : tab.key)}
          >
            {tab.label}
          </TabItem>
        );
      })}
      <TabItem icon="menu" aria-expanded={menuOpen} onClick={() => go(menuOpen ? 'rest' : 'menu')}>{menu.label}</TabItem>
    </div>
  );
}

export default {
  about: 'Hold a shortcut, then release it to see the brushstrokes move inside the icon.',
  uses: '/talks',
  tile: { width: 390, state: 'programs', on: 'night' },
  wide: 'page',
  on: ['paper', 'night', 'painting'],
  states,
  ways,
  draw: Bar,
};
