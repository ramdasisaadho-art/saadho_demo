import { useEffect, useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';

const asked = [];
const write = () => {
  const [now] = asked.slice(-1);
  if (now) document.documentElement.dataset.navGives = now.what;
  else delete document.documentElement.dataset.navGives;
};

/**
 * A page's own part asks the header for its place, while `what` names one or more of these (navbar.css):
 *   'all'     the header goes, and all of its line is free
 *   'middle'  its links and Donate go; the logo, Sign in and the ☰ stay, and presses between them go through
 *   'end'     Sign in, or one's own circle, goes
 *   'word'    Sign in is a round sign meanwhile, as large as one's own circle (--nav-circle) and where that stands:
 *             in the compact layout
 *   'logo'    the logo goes: with the two above, its whole line is free, and its pane stays
 *   'foot'    the bottom bar steps away, where the page has the whole screen (tabbar.css)
 *   'paper'   its glass turns to its sheets' paper: even under words that stay over photographs, and one with
 *             what the page unfolds from its edge
 * With null it asks nothing. The last to ask is heard. The header stays while the keyboard is in it, and
 * while a menu of its own is open.
 * What takes the place is best put in the header itself: useNavPlace.
 */
export function useNavGives(what) {
  useEffect(() => {
    if (!what) return;
    const ask = { what };
    asked.push(ask);
    write();
    return () => {
      asked.splice(asked.indexOf(ask), 1);
      write();
    };
  }, [what]);
}

/**
 * The header's own line, for a page's part to put its words in (createPortal) while the header gives it
 * (useNavGives): an element as large as the header, null until the header has woken: put in before, the
 * words would be found in it as React takes it over, and it be drawn anew. The words are then in the
 * header's colour (--fg), over its one pane, and step away with it for the phone menu. It lets
 * presses through: what is to be pressed says pointer-events: auto. --logo-w is the logo's width.
 */
export const useNavPlace = () => useSyncExternalStore(follow, () => place, () => null);

/** The ref of the header's element for it (Navbar): it is called once the header is awake. */
export const navPlace = (el) => {
  place = el;
  tell();
};

let place = null;
const { follow, tell } = followers();
