import { useEffect, useState } from 'react';

const asked = [];
const write = () => {
  const [now] = asked.slice(-1);
  if (now) document.documentElement.dataset.navGives = now.what;
  else delete document.documentElement.dataset.navGives;
};

/**
 * A page's own part asks the header for its place, while `what` names one or more of these (navbar.css):
 *   'all'     the header goes, and all of its line is free
 *   'middle'  its links and Donate go; the logo and Sign in stay, and presses between them go through
 *   'end'     Sign in, or one's own circle, goes
 *   'logo'    the logo goes: with the two above, its whole line is free, over its glass
 *   'paper'   its glass turns to its sheets' paper, for what the page unfolds from its edge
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
 * (useNavGives): an element as large as the header, null until the browser has it. The words are then in the
 * header's colour (--fg), over its one pane of glass, and step away with it for the phone menu. It lets
 * presses through: what is to be pressed says pointer-events: auto. --logo-w is the logo's width.
 */
export function useNavPlace() {
  const [place, setPlace] = useState(null);
  useEffect(() => setPlace(document.getElementById('nav-place')), []);
  return place;
}
