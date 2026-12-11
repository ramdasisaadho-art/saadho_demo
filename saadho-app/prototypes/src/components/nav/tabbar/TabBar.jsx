import { useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { afterAnimations } from '../../../lib/motion.js';
import { WaveIcon } from '../WaveIcon.jsx';
import { TAB_ICONS } from './tabIcons.js';
import { useNavContent } from '../navContent.js';
import './tabbar.css';

/** One of the bar's icons, drawn with the logo's brush (tabIcons.js). */
function TabIcon({ name }) {
  if (!TAB_ICONS[name]) return null;
  return (
    <svg
      className="tab-icon"
      viewBox="0 0 28 28"
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations/menu/icons
      dangerouslySetInnerHTML={{ __html: TAB_ICONS[name] }}
    />
  );
}

/* Restarts a data-* flag so its CSS animation plays again from the start */
function restart(el, key) {
  delete el.dataset[key];
  el.getBoundingClientRect();
  el.dataset[key] = '';
}
/** Each tab's latest release, so an earlier one tidying up never cuts a newer one short */
const releases = new WeakMap();

/**
 * Releasing a tab (tap, click, Enter): it springs back past its size, a fine ring spreads
 * from its icon, and the icon plays its motion (tabbar.css, as designed in
 * saadho-animations/menu). Hover and press are CSS only; this starts the release and
 * tidies the flags away once it has played, so the next release plays again.
 */
function release(e) {
  const tab = e.currentTarget;
  const icon = tab.querySelector('.tab-icon:not(.wave-icon)'); // Menu's waves have their own motion
  const id = (releases.get(tab) ?? 0) + 1;
  releases.set(tab, id);
  restart(tab, 'press');
  if (icon) restart(icon, 'play');
  afterAnimations(tab).then(() => {
    if (releases.get(tab) !== id) return;
    delete tab.dataset.press;
    if (icon) delete icon.dataset.play;
  });
}

/**
 * Phone bottom bar: Satsang · Wisdom · Sadhana · You · Menu.
 * Hidden at the top of the page; rises once you scroll. Glass like the header:
 * smoky over dark sections, milky over the cream page.
 * It steps away while the menu is open (the header's × closes the menu), and keeps
 * its look as it goes, so nothing flips mid-slide.
 *
 * The icons are drawn with the logo's brush, as designed in saadho-animations/menu:
 * the sun rising over the water, the open book whose edge is the logo's wave with the
 * drop as its flame, the lotus, head and shoulders, and the mark's two waves for Menu.
 * The current page's icon is in clay, a touch heavier, and plays once (the sun rises,
 * the book opens, the lotus opens) the first time the bar rises on a page.
 * Pressing, as designed there too: hover leaves a trace of ink in the icon, a press
 * squashes it as the ink soaks in, and releasing springs it back, plays it and spreads a
 * ring from it. The tab of the page you're on is selected: its icon filled, its label
 * resting on the logo's wave (each tab simply opens its page).
 *
 * You: "Sign in" until you sign in, then "You" (your photo shows inside the menu).
 *      It opens the menu straight at the quick sign-in or your Sadhana Space.
 * Live: from 7:30 AM IST on Sunday, Satsang reads "Live" in clay and leads to the
 *      Live Satsang page. Colour and a word, nothing blinking.
 * textOnly: words only, the current one in clay on a fine line (as in the header).
 */
export function TabBar({
  active,
  shown,
  surface = 'light',
  user,
  live,
  textOnly,
  menuOpen,
  menuView,
  onToggleMenu,
  onOpenYou,
}) {
  const nav = useNavContent();
  const youOpen = menuOpen && (menuView === 'signin' || menuView === 'account');

  // The current page's icon plays once, as the bar first rises on this page; done once
  // its play has ended (tabbar.css), so it never replays
  const bar = useRef(null);
  const [greeting, setGreeting] = useState('waiting');
  if (shown && greeting === 'waiting') setGreeting('playing');
  useEffect(() => {
    if (greeting !== 'playing') return;
    let live = true;
    afterAnimations(bar.current).then(() => live && setGreeting('done'));
    return () => {
      live = false;
    };
  }, [greeting]);

  const cls = cx(
    'tabbar',
    shown && 'is-shown',
    surface === 'dark' && 'tabbar--dark',
    textOnly && 'tabbar--text',
    greeting === 'playing' && 'is-greeting',
  );

  return (
    <nav ref={bar} className={cls} aria-label="Quick links" inert={!shown}>
      {/* Shortcuts to sections, from the navigation content (navContent.js tabBar) */}
      {nav.tabBar.map((t) => {
        const isLive = live && nav.live?.section === t.key;
        return (
          <a
            key={t.key}
            className={cx('tabbar__item', isLive && 'is-live')}
            href={isLive ? nav.live.href : t.href}
            aria-current={active === t.key ? 'page' : undefined}
            aria-label={isLive ? `${t.label}: live now` : undefined}
            onClick={release}
          >
            {!textOnly && <TabIcon name={t.icon} />}
            <span>{isLive ? nav.live.label : t.label}</span>
          </a>
        );
      })}

      <button
        className="tabbar__item"
        aria-expanded={youOpen}
        aria-controls="site-menu"
        aria-label={user ? 'My Sadhana Space' : 'Sign in'}
        onClick={(e) => {
          release(e);
          onOpenYou(e);
        }}
      >
        {!textOnly && <TabIcon name="you" />}
        <span>{user ? 'You' : 'Sign in'}</span>
      </button>

      <button
        className="tabbar__item"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={(e) => {
          release(e);
          onToggleMenu(e);
        }}
      >
        {!textOnly && <WaveIcon className="tab-icon" />}
        <span>Menu</span>
      </button>
    </nav>
  );
}
