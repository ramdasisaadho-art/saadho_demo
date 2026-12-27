import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL, SCREENS } from '../../playground/tools/look.js';
import { chooses } from '../address.js';
import { fit, NAME } from './fit.js';
import { rememberTall, screensOf, tallOf } from './heights.js';
import { roomsOf } from './look.js';
import { repeatFrom } from './repeat.js';
import { Screen } from './Screen.jsx';

const ROOMS = Object.keys(SCREENS);
/** What was asked for has played by then (ms). */
const LATER = 1200;

/**
 * A version on a phone, a tablet and a laptop beside each other, or on the one that was asked for, large. What a hand does on one happens on the
 * others (repeat.js). Of one alone the others come after it, and stay alive behind it: they do the same, and are there at once when they are asked for.
 * size: the room there may be;  high: how high it is (Show.jsx): they stand in its middle;  hrefOf(view): the address of a screen;  onSettled(): all are loaded and measured
 */
export function Screens({ piece, version, look, size, high, join, rank, onHear, hrefOf, onSettled }) {
  const isAll = look.view === ALL;
  const rooms = roomsOf(look.view);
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
    // As it is at first: opened by hand it may be taller, and go back again
    if (look.state === look.ownState) rooms.forEach((room) => rememberTall(piece, version, room, told[room].tall));
    onSettled();
  }, [isSettled, version, onSettled]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isSettled || been.length === ROOMS.length) return undefined;
    const later = setTimeout(() => setBeen(ROOMS), LATER);
    return () => clearTimeout(later);
  }, [isSettled, been]);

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
  const { places, foot } = useMemo(() => {
    // Until it has stood there it is as tall as it was the last time, or it is guessed
    const { places: all, high: needs } = fit(screensOf(piece, rooms, (room) => told[room]?.tall ?? tallOf(piece, version, room) ?? SCREENS[room].wide), size);
    const over = Math.max(0, (high - needs) / 2);
    return { places: Object.fromEntries(Object.entries(all).map(([room, place]) => [room, { ...place, y: place.y + over }])), foot: over + needs };
  }, [rooms.join(), told, size, high, piece, version]); // eslint-disable-line react-hooks/exhaustive-deps
  // One that isn't asked for stays where it was
  Object.assign(last.current, places);

  const line = isAll ? null : foot - NAME;
  return (
    <>
      {ROOMS.filter((room) => been.includes(room)).map((room) => (
        <Screen key={room} {...{ room, piece, version, look, join, rank }} isShown={rooms.includes(room)} isSettled={isSettled && told[room]?.of === version} isHidden={seen !== version || told[room]?.of !== version} place={last.current[room]} onTell={tell} onHear={(what, detail) => hear(room, what, detail)} />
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
