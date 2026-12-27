import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL, SCREENS } from '../../playground/tools/look.js';
import { chooses } from '../address.js';
import { fit, NAME } from './fit.js';
import { repeatFrom } from './repeat.js';
import { Screen } from './Screen.jsx';

const ROOMS = Object.keys(SCREENS);

/**
 * A version on a phone, a tablet and a laptop beside each other, or on the one that was asked for, large. What a hand does on one happens on the
 * others (repeat.js). One that was on show stays alive behind the others, in the same state, and is there at once when it is asked for again.
 * size: the room there is;  hrefOf(view): the address of a screen;  onSettled(): all are loaded and measured
 */
export function Screens({ piece, version, look, size, join, rank, onHear, hrefOf, onSettled }) {
  const isAll = look.view === ALL;
  const rooms = isAll ? ROOMS : [look.view];
  const [been, setBeen] = useState(rooms);
  if (rooms.some((room) => !been.includes(room))) setBeen(ROOMS.filter((room) => been.includes(room) || rooms.includes(room)));

  // What each has said of itself: how tall it is, and that it has been seen standing
  const [told, setTold] = useState({});
  const tell = useCallback((room, what) => setTold((was) => ({ ...was, [room]: what })), []);
  const isSettled = rooms.every((room) => told[room]?.of === version);
  // They come together with a new version; one that joins the others later comes by itself
  const [seen, setSeen] = useState(null);
  useEffect(() => {
    if (!isSettled) return;
    setSeen(version);
    onSettled();
  }, [isSettled, version, onSettled]);

  const windows = useRef(new Map());
  const heard = useRef(new WeakSet());
  const hear = (room, what, detail) => {
    if (what === 'ready') {
      const win = detail.from;
      windows.current.set(room, win);
      // A frame that has loaded anew has another document
      if (!heard.current.has(win.document)) repeatFrom(win, () => [...windows.current.values()].filter((other) => other !== win));
      heard.current.add(win.document);
    }
    onHear(what, detail);
  };

  const last = useRef({});
  const places = useMemo(() => {
    const isWhole = Boolean(piece.screen);
    const screens = rooms.map((room) => ({ room, isWhole, wide: SCREENS[room].wide, tall: isWhole ? SCREENS[room].tall : (told[room]?.tall ?? SCREENS[room].wide) }));
    return fit(screens, size);
  }, [rooms.join(), told, size, piece]); // eslint-disable-line react-hooks/exhaustive-deps
  // One that isn't asked for stays where it was
  Object.assign(last.current, places);

  const line = isAll ? null : size.height - NAME;
  return (
    <>
      {ROOMS.filter((room) => been.includes(room)).map((room) => (
        <Screen key={room} {...{ room, piece, version, look, join, rank }} isShown={rooms.includes(room)} isSettled={isSettled} isHidden={seen !== version || told[room]?.of !== version} place={last.current[room]} onTell={tell} onHear={(what, detail) => hear(room, what, detail)} />
      ))}
      <nav className="screen-names t-meta" aria-label="Screens" style={line === null ? undefined : { top: line }} data-row={line === null ? undefined : ''}>
        {ROOMS.map((room) => {
          const { x, y, scale, tall } = places[room] ?? {};
          return (
            <a
              key={room}
              className="screen-names__one"
              {...chooses(hrefOf(look.view === room ? ALL : room))}
              aria-current={look.view === room || undefined}
              style={line === null ? { translate: `calc(${x + (SCREENS[room].wide * scale) / 2}px - 50%) ${y + tall * scale}px` } : undefined}
            >
              {SCREENS[room].name}
            </a>
          );
        })}
      </nav>
    </>
  );
}
