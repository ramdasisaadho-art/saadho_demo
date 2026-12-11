import { useEffect, useRef } from 'react';
import { useScrollLock } from '../../../lib/hooks.js';
import { cx } from '../../../lib/cx.js';
import { afterTransitions } from '../../../lib/motion.js';
import { useNavContent } from '../navContent.js';
import { rippleGeometry } from './ripple.js';
import { MenuRoot } from './MenuRoot.jsx';
import { AccountLevel, SectionLevel, SignInLevel } from './MenuLevels.jsx';
import './menu.css';

/**
 * Full-screen menu for phones and tablets, opened by ☰ or the bottom bar's Menu.
 *
 * One quiet, centred list at a time, like a book's contents page:
 *   first   the six sections in light Fraunces, with air between them (no lines, no
 *           chevrons), resting in the middle of the page; Donate and the account at the foot.
 *   then    tap one and the list gives way to its pages: the section's name as a small
 *           letterspaced label (tap to go back) above its pages, and its photo printed onto
 *           the paper along the bottom edge, opening in black and white as colour blooms
 *           from the face (the header's panel, stacked)
 * Sign in and My Sadhana Space at the foot open their own level the same way:
 * the quick sign-in (number → one-time code), or who you are, your pages and Sign out.
 * Levels cross-fade in place; nothing slides. The bottom bar steps away while it is open.
 *
 * The menu opens as a ripple from the button you pressed, like the drop in the logo's
 * mark falling onto its waves, and drains back into it on close (from the design in
 * saadho-animations/menu). The lines rise in once the ripple has passed them; the
 * current section rests on the logo's lower wave.
 *
 * What it shows comes from the navigation content (useNavContent), the same that drives
 * the header. The levels: MenuRoot, then a SectionLevel for each section with pages and
 * for Donate, AccountLevel and SignInLevel (MenuLevels.jsx),
 * each inside a MenuLevel. This shell holds the ripple, the scroll lock, Esc, and focus.
 *
 * origin: { x, y, size } of the button pressed (default: the header's ☰).
 * view / onViewChange: the level on show (null: the sections; a section's key or Donate's;
 *   'signin'; 'account'), held by the app so the bar's You can open the menu there.
 * live: Sunday's doors are open; a small clay "Live" sits beside Satsang.
 * feature: { session, status } puts the next Satsang above the foot (preview: ?menu=next).
 */
export function MenuOverlay({
  open,
  origin,
  onClose,
  view,
  onViewChange,
  feature,
  live,
  active,
  user,
  onSignIn,
  onSignOut,
}) {
  const nav = useNavContent();
  const root = useRef(null);
  const scroller = useRef(null);
  useScrollLock(open);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Closing returns to the sections, once the ripple has drained away (menu.css)
  useEffect(() => {
    if (open) return;
    let live = true;
    afterTransitions(root.current).then(() => live && onViewChange(null));
    return () => {
      live = false;
    };
  }, [open, onViewChange]);

  // The ripple: a circle centred on the button, scaled from the button's size to past the
  // farthest corner. Set in the same render as `open`, so it always starts at the button.
  const { o, R } = rippleGeometry(origin);
  const rippleStyle = { '--rx': `${o.x}px`, '--ry': `${o.y}px`, '--rr': `${R}px` };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Keyboard: focus follows you in and back out
  const go = (key) => {
    const from = view;
    onViewChange(key);
    requestAnimationFrame(() => {
      const target = key
        ? root.current?.querySelector(`#menu-${key} .menu__back`)
        : root.current?.querySelector(`[aria-controls="menu-${from}"]`);
      target?.focus({ preventScroll: true });
    });
    scroller.current?.scrollTo({ top: 0 });
  };
  const back = () => go(null);

  // Signing in or out: return to the sections first, then change the account once the
  // level we left has faded, so it never vanishes mid-way (the foot settles in later
  // anyway). Not cancelled by moving on: the sign-in or -out always lands.
  const swapAfterBack = useRef(null);
  const backThen = (fn) => {
    swapAfterBack.current = { fn, from: view };
    back();
  };
  useEffect(() => {
    const swap = swapAfterBack.current;
    if (!swap || view !== null) return;
    swapAfterBack.current = null;
    afterTransitions(root.current?.querySelector(`#menu-${swap.from}`)).then(() => mounted.current && swap.fn());
  }, [view]);

  return (
    <>
      {/* The ripple's fine edge, just outside the menu's widening circle (menu.css) */}
      <div className={cx('menu-rim', open && 'is-open')} style={rippleStyle} aria-hidden="true" />
      <div
        id="site-menu"
        ref={root}
        className={cx('menu', open && 'is-open')}
        style={rippleStyle}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="menu__scroll" ref={scroller}>
          <div className="menu__inner">
            <MenuRoot view={view} active={active} live={live} feature={feature} user={user} go={go} onNavigate={onClose} />
            {/* Every section with pages, and Donate: the same content as the header's panels */}
            {nav.panels.map((s) => (
              <SectionLevel key={s.key} section={s} shown={view === s.key} open={open} onBack={back} onNavigate={onClose} />
            ))}
            {user ? (
              <AccountLevel
                user={user}
                shown={view === 'account'}
                onBack={back}
                onNavigate={onClose}
                onSignOut={() => backThen(() => onSignOut?.())}
              />
            ) : (
              <SignInLevel
                shown={view === 'signin'}
                onBack={back}
                onSignedIn={(contact) => backThen(() => onSignIn?.(contact))}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
