import { useCallback, useMemo, useRef, useState } from 'react';
import { Navbar } from './components/nav/header/Navbar.jsx';
import { TabBar } from './components/nav/tabbar/TabBar.jsx';
import { MenuOverlay } from './components/nav/menu/MenuOverlay.jsx';
import { Footer } from './components/Footer.jsx';
import { NavContentProvider } from './components/nav/NavContentProvider.jsx';
import { DEFAULT_NAV } from './components/nav/navData.js';
import { SatsangPage } from './pages/satsang/SatsangPage.jsx';
import { useNow, useScrollState, useSurfaceUnder } from './lib/hooks.js';
import { useNavLayout } from './components/nav/useNavLayout.js';
import { sessionStatus, upcomingSatsangs } from './lib/satsang.js';
import { SAMPLE_AVATAR } from './assets.js';
import { headerCoveredAt, originOf } from './components/nav/menu/ripple.js';

/*
  Preview helpers (URL params):
    ?now=2026-12-13T07:45:00+05:30   pretend it is this moment (try the doors-open and live states)
    ?user=1 / ?user=0                 start signed in / signed out (otherwise: as you left it;
                                      sign in from the header with any number and any 6 digits)
    ?avatar=photo                     the signed-in person has a profile photo (default: their initial)
    ?name=0                           …and hasn't given their name yet (their card shows how they signed in)
    ?glass=light                      milky header glass everywhere (default adapts: smoky over dark sections)
    ?menu=next                        phone menu: feature the next Satsang above Donate / You
    ?bar=text                         phone bottom bar: words only, no icons
    ?bg=mountains                     the Satsang page set in the Himalayas: the scene descends as you
                                      scroll and ends at dusk above the ashram (warm evening;
                                      &dusk=alpenglow for the rose one)
    (Sunday 7:30–9:00 AM IST the bar's Satsang turns Live; try ?now=2026-12-13T08:10:00+05:30)
*/
const params = new URLSearchParams(window.location.search);

// Prototype sign-in: remembered in this browser only (storage may be unavailable)
// The sample person's profile: their name (asked when they register; their card shows it,
// and their initial comes from it), a profile photo if they've added one, and the number
// or email they sign in with (their card falls back to it if there's no name yet)
const BASE_USER = { name: params.get('name') === '0' ? '' : 'Vani Sharma', contact: '+91 98765 43210' };
const SAMPLE_USER = params.get('avatar') === 'photo' ? { ...BASE_USER, photo: SAMPLE_AVATAR } : BASE_USER;
const USER_KEY = 'saadho-proto-user';
// The app holds only the sign-in itself ({ contact }); the person is always built from
// the profile above, so it can never be missing a field (as a real site would fetch it)
function initialSession() {
  if (params.get('user') === '1') return {};
  if (params.get('user') === '0') return null;
  try {
    return localStorage.getItem(USER_KEY) === '1' ? {} : null;
  } catch {
    return null;
  }
}
function rememberUser(signedIn) {
  try {
    localStorage.setItem(USER_KEY, signedIn ? '1' : '0');
  } catch {
    /* fine: the prototype just forgets on reload */
  }
}

export default function App() {
  const offset = useMemo(() => {
    // A '+' typed in an address arrives as a space (…T07:45:00+05:30): put it back
    const t = params.get('now')?.replace(' ', '+');
    const d = t ? new Date(t) : null;
    return d && !Number.isNaN(d.getTime()) ? d.getTime() - Date.now() : 0;
  }, []);
  const real = useNow();
  const now = new Date(real.getTime() + offset);

  const [session, setSession] = useState(initialSession);
  const user = useMemo(
    () => (session ? { ...SAMPLE_USER, ...(session.contact ? { contact: session.contact } : null) } : null),
    [session],
  );
  const signIn = useCallback((contact) => {
    setSession(contact ? { contact } : {});
    rememberUser(true);
  }, []);
  const signOut = useCallback(() => {
    setSession(null);
    rememberUser(false);
  }, []);
  const scrolled = useScrollState(80, 32);
  const surface = useSurfaceUnder(40, 'top');
  const surfaceBelow = useSurfaceUnder(36, 'bottom');
  // The next Satsang, and whether its doors are open (Sunday 7:30 AM IST until it ends)
  const next = upcomingSatsangs(now, 1)[0];
  const status = sessionStatus(next, now);
  const live = status !== 'upcoming';

  // The phone menu, and the level it shows: null (sections), a section, 'signin' or 'account'
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuView, setMenuView] = useState(null);
  // The navigation's content: navData.js for now; later the CMS's, passed in its place
  const navContent = DEFAULT_NAV;
  // Full header, or logo · ☰ (narrow screens, or whenever the full row doesn't fit):
  // decided once here, for the header, the phone menu and the bottom bar alike
  const navRow = useRef(null);
  const compact = useNavLayout(navRow);
  // The menu belongs to the compact layout: when the header goes back to full (a wider
  // window), the menu closes (freeing the page's scroll and the header's look). Adjusted
  // during render, so the full header never draws a frame in the menu's state.
  if (menuOpen && !compact) setMenuOpen(false);
  // The menu's ripple spreads from the button you pressed (the ☰, or the bar's Menu or
  // You) and always drains back into the header's ×, the button that closes it. The
  // header waits to clear its glass until the ripple has spread under it.
  const [menuOrigin, setMenuOrigin] = useState(null);
  const [menuDelay, setMenuDelay] = useState(null);
  const burgerRef = useRef(null); // the header's ☰ / ×, where the ripple drains back to
  const openFrom = (e) => {
    const origin = originOf(e?.currentTarget);
    setMenuOrigin(origin);
    setMenuDelay(Math.max(0, Math.round(headerCoveredAt(origin) - 30)));
  };
  const drainToClose = () => setMenuOrigin(originOf(burgerRef.current));
  // Donate's pulse in the menu, while it plays: the header times its marks by it
  const [menuPulse, setMenuPulse] = useState(null);
  const closeMenu = useCallback(() => {
    drainToClose();
    setMenuOpen(false);
  }, []);
  // ☰ and the bar's Menu: open at the sections, or close
  const toggleMenu = useCallback(
    (e) => {
      if (menuOpen) {
        drainToClose();
        setMenuOpen(false);
        return;
      }
      openFrom(e);
      setMenuView(null);
      setMenuOpen(true);
    },
    [menuOpen],
  );
  // The bar's You: opens the menu straight at sign-in or your Sadhana Space; again closes it
  const youView = menuView === 'signin' || menuView === 'account';
  const openYou = useCallback(
    (e) => {
      if (menuOpen && youView) {
        drainToClose();
        setMenuOpen(false);
        return;
      }
      openFrom(e);
      setMenuView(user ? 'account' : 'signin');
      setMenuOpen(true);
    },
    [menuOpen, youView, user],
  );

  return (
    <NavContentProvider content={navContent}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar
        active="satsang"
        user={user}
        onSignIn={signIn}
        onSignOut={signOut}
        surface={surface}
        glassTone={params.get('glass') === 'light' ? 'light' : 'auto'}
        scrolled={scrolled}
        menuOpen={menuOpen}
        menuDelay={menuDelay}
        onToggleMenu={toggleMenu}
        burgerRef={burgerRef}
        rowRef={navRow}
        compact={compact}
        pulse={menuOpen ? menuPulse : null}
      />
      {/* The page rests behind the open menu: out of reach of focus and readers */}
      <div inert={menuOpen}>
        <SatsangPage
          now={now}
          backdrop={params.get('bg') === 'mountains' ? 'mountains' : 'paper'}
          dusk={params.get('dusk') === 'alpenglow' ? 'alpenglow' : 'warm'}
        />
        <Footer />
      </div>
      <MenuOverlay
        open={menuOpen}
        origin={menuOrigin}
        onClose={closeMenu}
        view={menuView}
        onViewChange={setMenuView}
        feature={params.get('menu') === 'next' ? { session: next, status } : null}
        live={live}
        active="satsang"
        user={user}
        onSignIn={signIn}
        onSignOut={signOut}
        returnFocusRef={burgerRef}
        onPulse={setMenuPulse}
      />
      {/* The bar steps away while the menu is open: the header's × closes it */}
      <TabBar
        active="satsang"
        shown={scrolled && !menuOpen}
        surface={surfaceBelow}
        user={user}
        live={live}
        textOnly={params.get('bar') === 'text'}
        menuOpen={menuOpen}
        menuView={menuView}
        onToggleMenu={toggleMenu}
        onOpenYou={openYou}
      />
    </NavContentProvider>
  );
}
