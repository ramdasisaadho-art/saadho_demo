import { useEffect, useRef, useState } from 'react';
import { cx } from '../../../lib/cx.js';
import { afterAnimations } from '../../../lib/motion.js';
import { replay } from '../../../lib/replay.js';
import { WaveIcon } from '../WaveIcon.jsx';
import { TAB_ICONS } from './tabIcons.js';
import { useNavContent } from '../navContent.js';
import './tabbar.css';

/** One of the bar's icons, drawn with the logo's brush (tabIcons.js). Without a drawing
 *  (an unknown name in the content), an empty place of the same size keeps the labels in line. */
function TabIcon({ name }) {
  if (!TAB_ICONS[name]) return <span className="tab-icon" aria-hidden="true" />;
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

/** A tab's words (ending in "…" if they're too long for their place: tabbar.css) */
const TabLabel = ({ children }) => (
  <span>
    <span className="tabbar__label">{children}</span>
  </span>
);

/**
 * Releasing a tab (tap, click, Enter): it springs back past its size, a fine ring spreads
 * from its icon, and the icon plays its motion (tabbar.css, as designed in
 * saadho-animations/menu). Hover and press are CSS only; this plays the release (replay
 * tidies the flags away once played, so the next release plays again).
 */
function release(e) {
  const tab = e.currentTarget;
  replay(tab, 'press');
  replay(tab.querySelector('.tab-icon:not(.wave-icon)'), 'play'); // Menu's waves have their own motion
}

/**
 * Phone bottom bar: the content's shortcuts (up to three: Satsang · Wisdom · Sadhana), then
 * You and Menu, sharing the width equally.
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
            <TabLabel>{isLive ? nav.live.label : t.label}</TabLabel>
          </a>
        );
      })}

      <button
        className="tabbar__item"
        aria-expanded={youOpen}
        aria-controls="site-menu"
        aria-label={user ? nav.account.label : nav.signIn.label}
        onClick={(e) => {
          release(e);
          onOpenYou(e);
        }}
      >
        {!textOnly && <TabIcon name="you" />}
        <TabLabel>{user ? nav.account.short : nav.signIn.label}</TabLabel>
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
        <TabLabel>Menu</TabLabel>
      </button>
    </nav>
  );
}
