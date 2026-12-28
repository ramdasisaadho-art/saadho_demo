import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { link } from './address.js';
import { addressOf } from './List.jsx';
import { ON_SITE, standingOf } from './piece.js';
import { pageOf, PAGES, wordOf } from './places.js';
import { stillHeights } from './stillHeights.js';
import { LAST, takeTurn } from './turns.js';
import { leaveWord } from '#studies/showPart.js';
import './page-map.css';

/** The window the page is seen in, a laptop's (px), and how far it is shown under its last part, or to its end. */
const WIDE = 1010;
const TALL = 790;
const UNDER = 160;
/** How often its parts are measured while the page comes to stand, and for how long (ms). */
const OFTEN = 350;
const LONG = 6000;
/** A part that is pressed for has so long to open, before it is pressed for again (ms). */
const OPENS = 1500;

/** What waits to be shown has its place already. */
const isSeen = (el) => el.getClientRects().length > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });

/**
 * A page of the site itself, made small, with its parts outlined where they are (`at`, places.js). Beside the page's list it is
 * whole, and an outline leads to its part; at a component it is the window one meets it in, with all but that part pale, and leads
 * there on the site. It is one frame, kept while one stays on the page: it lies over the place that is left for it (slot), wherever that is.
 * parts: all that is outlined: [{ key, name, at, … }];  part, piece: what is looked at, or null for the page's list
 */
export function PageMap({ page, parts, part, piece, slot, lit, onPoint }) {
  const address = part?.address ?? PAGES[page].address;
  const place = usePlace(slot, part);
  const frame = useRef(null);
  const scroller = useRef(null);
  const [src, setSrc] = useState(null);
  const { height, spots } = useSpots({ frame, src, parts, scroll: part?.scroll ?? 0, opens: part?.opens });
  // After what one came to look at
  useEffect(() => takeTurn(() => setSrc(address + (address.includes('?') ? '&' : '?') + 'studies=0'), LAST), [address]);

  const scale = place ? place.width / WIDE : 0;
  const spot = part && spots[part.key];
  // A small one stands round its part
  const top = spot && place ? Math.max(0, Math.min(spot.height * scale > place.height ? spot.top - UNDER / 4 : spot.top + spot.height / 2 - place.height / scale / 2, height - place.height / scale)) : 0;

  // Large, it is as tall as the page, or as the window has room; and what is lit in the list comes into sight
  useLayoutEffect(() => {
    if (slot && !part) slot.style.height = `${height * scale}px`;
  }, [slot, part, height, scale]);
  useEffect(() => {
    const box = scroller.current;
    const at = !part && lit && spots[lit];
    if (!box || !at) return;
    const [from, to] = [at.top * scale, (at.top + at.height) * scale];
    if (from < box.scrollTop || to > box.scrollTop + box.clientHeight) box.scrollTo({ top: from - UNDER / 2, behavior: 'smooth' });
  }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!place) return null;
  // The small in the large can both be pressed
  const inOrder = parts.filter(({ key }) => spots[key]).sort((a, b) => spots[b.key].width * spots[b.key].height - spots[a.key].width * spots[a.key].height);
  const there = part && onSiteOf(piece, part);
  return (
    <div className="page-map" data-small={part ? '' : undefined} style={{ left: place.left, top: place.top, width: place.width }}>
      <div className="page-map__view no-bar" ref={scroller} style={part ? { height: place.height } : undefined}>
        <div className="page-map__all" style={{ height: height * scale, transform: top ? `translateY(${-top * scale}px)` : undefined }}>
          <iframe key={`${address} ${part?.opens ?? ''}`} ref={frame} className="page-map__page" src={src ?? undefined} width={WIDE} height={height} style={{ transform: `scale(${scale})` }} title={`${PAGES[page].name}, the page`} inert tabIndex={-1} data-ready={Object.keys(spots).length ? '' : undefined} />
          {part ? spot && <span className="page-map__spot is-lit" style={styleOf(spot, scale)} /> : inOrder.map((one) => (
            <a
              key={one.key}
              className={`page-map__spot${lit === one.key ? ' is-lit' : ''}${one.pieces ? '' : ' page-map__spot--study'}`}
              style={styleOf(spots[one.key], scale)}
              {...(one.pieces ? link(addressOf(one)) : { href: one.address })}
              aria-hidden="true"
              tabIndex={-1}
              onPointerEnter={() => onPoint(one.key)}
              onPointerLeave={() => onPoint(null)}
            >
              <span className="page-map__name t-meta">{one.name}</span>
            </a>
          ))}
        </div>
      </div>
      {part && (
        <a className="page-map__to t-meta" href={there} onClick={() => leaveWord(there, wordOf(part))} style={{ paddingTop: place.height + 6 }}>
          See it on “{PAGES[pageOf(there)].name}”<span className="page-map__seen playground__quiet">{part.seen && `, ${part.seen}`}</span>
        </a>
      )}
    </div>
  );
}

/** Where on the site a piece is seen, on the page one looks at it on if it can be. */
function onSiteOf(piece, part) {
  const all = piece.versions.map((version) => standingOf(piece, version)).filter(({ status }) => status === ON_SITE).map(({ address }) => address);
  return all.find((one) => pageOf(one) === part.page) ?? all[0] ?? part.address ?? PAGES[part.page].address;
}

const styleOf = ({ left, top, width, height }, scale) => ({ left: left * scale - 2, top: top * scale - 2, width: Math.max(9, width * scale + 4), height: Math.max(9, height * scale + 4) });

/** Where the place left for it is, within what holds them both; and its size. */
function usePlace(slot, part) {
  const [place, set] = useState(null);
  useLayoutEffect(() => {
    // One of a part that has just been left is on its way out
    if (!slot?.isConnected) {
      set(null);
      return undefined;
    }
    const look = () => {
      if (!slot.isConnected) return;
      const { left, top, width, height } = slot.getBoundingClientRect();
      const from = slot.closest('main').getBoundingClientRect();
      set((was) => {
        const now = { left: left - from.left, top: top - from.top, width, height };
        return was && Object.keys(now).every((key) => was[key] === now[key]) ? was : now;
      });
    };
    look();
    const watch = new ResizeObserver(look);
    watch.observe(slot);
    // What stands over it may grow
    watch.observe(slot.closest('main'));
    watch.observe(slot.parentElement);
    return () => watch.disconnect();
  }, [slot, part?.key]);
  return place;
}

/** What is pressed for with `opens` has come. */
const isThere = (doc, parts, opens) => parts.some((part) => part.opens === opens && [...doc.querySelectorAll(part.at)].some(isSeen));

/** The parts where they are on the page, measured as it comes to stand; and how much of the page is shown. */
function useSpots({ frame, src, parts, scroll, opens }) {
  const [state, set] = useState({ height: TALL, spots: {} });
  const all = parts.map(({ key, at }) => `${key} ${at}`).join();
  useEffect(() => {
    if (!src) return undefined;
    set((was) => ({ ...was, spots: {} }));
    const since = performance.now();
    let pressed = 0;
    const look = () => {
      const win = frame.current?.contentWindow;
      const doc = win?.document;
      if (!doc?.querySelector('#main > *') || win.location.href === 'about:blank') return;
      stillHeights(doc, TALL);
      win.scrollTo({ top: scroll, behavior: 'instant' });
      if (opens && !isThere(doc, parts, opens) && performance.now() - pressed > OPENS) {
        doc.querySelector(opens)?.click();
        pressed = performance.now();
      }
      const spots = {};
      for (const { key, at } of parts) {
        const el = at && [...doc.querySelectorAll(at)].find(isSeen);
        if (el) {
          const { left, top, width, height } = el.getBoundingClientRect();
          if (width && height) spots[key] = { left, top, width, height };
        }
      }
      const whole = doc.querySelector('.site')?.getBoundingClientRect().height ?? doc.body.scrollHeight;
      const last = Math.max(TALL, ...Object.values(spots).map((spot) => spot.top + spot.height + UNDER));
      const height = Math.round(whole - last < TALL ? whole : last);
      set((was) => (was.height === height && JSON.stringify(was.spots) === JSON.stringify(spots) ? was : { height, spots }));
      if (performance.now() - since > LONG) clearInterval(timer);
    };
    const timer = setInterval(look, OFTEN);
    return () => clearInterval(timer);
  }, [src, all, scroll, opens]); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}
