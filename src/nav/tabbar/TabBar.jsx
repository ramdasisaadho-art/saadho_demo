import { Fragment, useEffect, useRef, useState } from 'react';
import { BarIcon } from '#components/icons/BarIcon.jsx';
import { cx } from '#lib/cx.js';
import { afterAnimations, onceDone } from '#lib/motion.js';
import { useNavContent } from '#nav/navContent.js';
import { middleOf, TabItem } from './TabItem.jsx';
import { useTrayDesign } from './trayDesign.js';
import { useAlight } from './useAlight.js';
import { useGround } from './useGround.js';
import { useTabTray } from './useTabTray.js';

/**
 * The bar along a phone's foot: up to four shortcuts from the navigation content (tabBar), then
 * Menu, sharing the width equally. A shortcut is a section or a page.
 *
 * The coin (tab-coin.css) always stands in the middle of the bar, on every page, so the bar keeps
 * its balance: it belongs to the middle place, whichever that is, and says nothing of where you
 * are. The place whose key is `active`, the current page's section, is marked by its words and
 * its drawing, lit (tabbar.css, tab-icon.css); on a page of no section, none is. It comes alight by its
 * own movement, once, as one arrives (useAlight).
 *
 * It is glass like the header, light over the cream page and dark over dark sections, and darker
 * still over a picture, as a talk's film is (useGround).
 * While `shown` it is there; it steps away while the menu is open (the header's × closes the
 * menu). menuRef: attached to Menu, so focus can return to it as the menu closes. The coin swells
 * into place once, as the bar first shows on a page.
 *
 * A shortcut to a section with pages (Programs, Teachings: its `panel`) opens them in a card above
 * the bar (trayDesign.js), rather than going straight to the section; the card leads to the
 * section's own page too, and marks the page you're on (activeHref) as the header's panels do.
 * While it's open the page rests under a veil (a tap on it closes the card), the place is lit and
 * the others step back (useTabTray: one card at a time, and what closes it).
 *
 * live: from 7:30 AM IST on Sunday, the live section's place (Satsang) reads "Live" in clay and
 *       leads to the Live Satsang page. Colour and a word, nothing blinking.
 */
export function TabBar({
  active,
  activeHref,
  shown: asked,
  live,
  menuOpen,
  onToggleMenu,
  menuRef,
}) {
  const nav = useNavContent();
  const middle = middleOf(nav.tabBar);
  const { name: design, Tray } = useTrayDesign();

  const bar = useRef(null);
  const ground = useGround(bar);
  // Not before it knows what it stands over, so it rises in its own colour and doesn't change under one's eyes
  const shown = asked && ground !== null;

  // The coin swells into place once, as the bar first shows on this page
  const [greeting, setGreeting] = useState('waiting');
  if (shown && greeting === 'waiting') setGreeting('playing');
  useEffect(() => {
    if (greeting !== 'playing') return;
    return onceDone(afterAnimations(bar.current), () => setGreeting('done'));
  }, [greeting]);

  const isAlight = useAlight(bar, shown);

  // The card of pages open over the bar, if any. A design whose paper the bar becomes (joinsBar)
  // keeps it so while its card is open and until it has gone
  const trays = useTabTray(shown);
  const joined = Boolean(Tray.joinsBar) && (trays.openKey !== null || trays.leavingKey !== null);

  const cls = cx(
    'tabbar',
    shown && 'is-shown',
    ground !== null && ground !== 'light' && !joined && 'tabbar--dark',
    ground === 'picture' && !joined && 'tabbar--deep',
    greeting === 'playing' && 'is-greeting',
    !isAlight && 'is-unlit',
    trays.openKey !== null && 'is-tray-open',
    joined && 'is-joined',
  );

  return (
    <nav ref={bar} className={cls} data-tray={design} aria-label="Quick links" inert={!shown}>
      {/* Under the bar, over the page, while a card is open: a tap beside the card closes it */}
      <div className={cx('tabbar__veil', trays.openKey !== null && 'is-shown')} aria-hidden="true" onClick={trays.close} />

      {nav.tabBar.map((t) => {
        const isLive = live && nav.live.section === t.key;
        const onCoin = t === middle;
        const item = { icon: t.icon, coin: onCoin, current: active === t.key };
        // A section with pages opens them above the bar (live, it leads straight to the live page).
        // Its card follows it, so Tab moves from the tab into its pages
        if (t.panel && !isLive) {
          const { tab, tray } = trays.refsOf(t.key);
          const open = trays.openKey === t.key;
          // Opened straight from another tab's card: that card; replaced by one: the card now open.
          // For a design that reshapes one card into the next
          const from = open && trays.previousKey ? trays.refsOf(trays.previousKey).tray : null;
          const to = !open && trays.previousKey === t.key && trays.openKey ? trays.refsOf(trays.openKey).tray : null;
          return (
            <Fragment key={t.key}>
              <TabItem
                {...item}
                ref={tab}
                pages
                aria-expanded={open}
                aria-controls={`tray-${t.key}`}
                onClick={() => trays.toggle(t.key)}
              >
                {t.label}
              </TabItem>
              <Tray
                ref={tray}
                id={`tray-${t.key}`}
                section={t.panel}
                current={activeHref}
                open={open}
                tabRef={tab}
                from={from}
                to={to}
                onCoin={onCoin}
                drawing={<BarIcon name={t.icon} />}
                onClose={trays.close}
                onNavigate={trays.close}
              />
            </Fragment>
          );
        }
        return (
          <TabItem
            key={t.key}
            {...item}
            live={isLive}
            href={isLive ? nav.live.href : t.href}
            aria-label={isLive ? `${t.label}: live now` : undefined}
            onClick={trays.close}
          >
            {isLive ? nav.live.label : t.label}
          </TabItem>
        );
      })}

      <TabItem
        ref={menuRef}
        icon="menu"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={(e) => {
          trays.close();
          onToggleMenu(e);
        }}
      >
        {nav.menu.label}
      </TabItem>
    </nav>
  );
}
