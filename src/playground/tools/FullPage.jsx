import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { link, withChanges, write } from './address.js';
import { FullBar } from './FullBar.jsx';
import { ALL, frameOf, lookOf } from './look.js';
import { groupsOf, nameOfVersion } from './pieces.js';
import { markSeen } from './seen.js';
import { frames } from './time.js';
import { FIRST } from './turns.js';
import { useAside } from './useAside.js';
import { useFrame } from './useFrame.js';
import './full-page.css';

/** So many stay loaded, so that going back to one one has just seen is at once. */
const KEPT = 3;
/** A page stands once it has been as tall for so many frames; waited for so many at most. */
const STILL = 6;
const AT_MOST = 240;
const TYPES = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

const scrolls = (win) => win.document.documentElement.scrollHeight - win.innerHeight;
/** How far down a page one is, 0 to 1. */
const shareOf = (win) => (scrolls(win) > 0 ? win.scrollY / scrolls(win) : 0);

async function stands(win) {
  let tall = 0;
  for (let still = 0, all = 0; still < STILL && all < AT_MOST; all++) {
    await frames(1);
    const now = win.document.querySelector('.stage__room, .alone__wrong')?.offsetHeight ?? 0;
    still = now && now === tall ? still + 1 : 0;
    tall = now;
  }
}

/**
 * A piece that is a whole page, over the whole window, as it is read (?room=full, look.js). Low in the corner is the list of its versions
 * (FullBar.jsx): one goes from one to another in the same state and at the same place of the page (to its top where they are in groups,
 * pieces.js). Each is a frame of its own, laid over the one before once it stands. With no version in the address the list is open from the start.
 */
export function FullPage({ piece, address }) {
  const params = useMemo(() => new URLSearchParams(address.split('?')[1]), [address]);
  const look = useMemo(() => lookOf(params, piece), [params, piece]);
  const { states = [] } = piece;
  const versions = useMemo(() => groupsOf(piece).flatMap((group) => group.versions), [piece]);
  const isNamed = params.has('version');
  const version = isNamed ? look.version : versions[0];
  const all = states.filter((one) => one !== ALL);
  // Its states are known once the first frame has told them: until then none is its first
  const first = all[0];
  const state = first && !all.includes(look.state) ? first : look.state;
  const isIt = (sheet) => sheet.version === version && (sheet.state ?? first) === (state ?? first);

  const [sheets, setSheets] = useState([]);
  const [shown, setShown] = useState({});
  const [leads, setLeads] = useState(null);
  const [isOpen, open] = useState(!isNamed);
  const wins = useRef(new Map());
  const count = useRef(0);
  const bar = useRef(null);
  const wanted = sheets.find(isIt);
  useEffect(() => markSeen(piece, [version]), [piece, version]);
  useEffect(() => setLeads(null), [address]);

  useEffect(() => {
    if (wanted) return;
    const id = ++count.current;
    setSheets((were) => {
      // Never in another order: a frame that is moved is loaded anew
      const kept = were.filter(({ id: one }) => wins.current.has(one)).slice(1 - KEPT);
      const now = were.find((one) => one.id === shown.now);
      return [...(now && !kept.includes(now) ? [now] : []), ...kept, { id, version, state }];
    });
  }, [wanted, version, state, shown.now]);

  // The one asked for stands: it is taken to the same place, or its top, and comes
  const [standing, setStanding] = useState([]);
  const isStanding = wanted && standing.includes(wanted.id);
  useEffect(() => {
    if (!isStanding || shown.now === wanted.id) return undefined;
    let isLeft = false;
    const win = wins.current.get(wanted.id);
    const before = sheets.find(({ id }) => id === shown.now);
    const top = !piece.groups && before && (before.state ?? first) === (wanted.state ?? first) ? shareOf(wins.current.get(before.id)) * scrolls(win) : 0;
    win.scrollTo({ top, behavior: 'instant' });
    frames(2).then(() => {
      if (!isLeft) setShown((was) => ({ now: wanted.id, before: was.now }));
    });
    return () => {
      isLeft = true;
    };
  }, [isStanding, wanted?.id, shown.now]); // eslint-disable-line react-hooks/exhaustive-deps

  // The keyboard is on the page, unless it is on the bar
  useEffect(() => {
    if (shown.now && !bar.current.contains(document.activeElement)) wins.current.get(shown.now).focus();
  }, [shown.now]);

  const step = (by) => write({ version: versions[(versions.indexOf(version) + by + versions.length) % versions.length] });
  const close = withChanges(address, { room: null });
  const latest = useRef();
  latest.current = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.key === 'Escape' && isOpen) return void open(false);
    if (e.key === 'Escape') return void link(close).onClick(e);
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || versions.length < 2 || e.target.closest?.(TYPES)) return;
    e.preventDefault();
    step(by);
  };
  useEffect(() => {
    const press = (e) => latest.current(e);
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  const onStand = useCallback((id, win) => {
    wins.current.set(id, win);
    win.addEventListener('keydown', (e) => latest.current(e));
    // One goes on with the page: the list is out of its way
    const goOn = () => {
      if (bar.current.contains(document.activeElement)) win.focus();
      open(false);
    };
    for (const does of ['wheel', 'touchmove', 'pointerdown']) win.addEventListener(does, goOn, { passive: true });
    setStanding((were) => [...were, id]);
  }, []);
  const onLeave = useCallback((id) => {
    wins.current.delete(id);
    setStanding((were) => were.filter((one) => one !== id));
  }, []);
  const onHear = (sheet, what, detail) => {
    if (sheet.id !== shown.now) return;
    if (what === 'leads') setLeads(detail.to);
    // A press on the page itself has taken it to another state
    if (what === 'went') {
      setSheets((were) => were.map((one) => (one.id === sheet.id ? { ...one, state: detail.state } : one)));
      write({ state: detail.state });
    }
  };

  const isAside = useAside(wins.current.get(shown.now));
  return (
    <main id="main" className="full-page">
      <h1 className="visually-hidden">{nameOfVersion(piece, version)}</h1>
      {sheets.map((sheet) => (
        <Sheet
          key={sheet.id}
          sheet={sheet}
          address={frameOf(piece.name, sheet.version, { ...look, state: sheet.state, way: null, on: look.groundOf(sheet.version) })}
          is={sheet.id === shown.now ? 'shown' : sheet.id === shown.before ? 'before' : undefined}
          title={nameOfVersion(piece, sheet.version)}
          {...{ onStand, onLeave, onHear }}
        />
      ))}
      <FullBar
        ref={bar}
        {...{ piece, versions, version, state, close, isAside, leads, isOpen }}
        states={all}
        isComing={shown.now !== wanted?.id}
        onOpen={open}
        onStep={step}
        // Over the bar, too, the wheel moves the page
        onWheel={(e) => wins.current.get(shown.now)?.scrollBy({ top: e.deltaY, behavior: 'instant' })}
      />
    </main>
  );
}

/** One version in one state, in its frame. is: 'shown', 'before': under the one that comes */
function Sheet({ sheet, address, is, title, onStand, onLeave, onHear }) {
  const box = useRef(null);
  const { ref, src, isReady } = useFrame({ box, address, rank: FIRST, onHear: (what, detail) => onHear(sheet, what, detail) });
  useEffect(() => {
    if (!isReady) return undefined;
    let isLeft = false;
    const win = ref.current.contentWindow;
    stands(win).then(() => isLeft || onStand(sheet.id, win));
    return () => {
      isLeft = true;
      onLeave(sheet.id);
    };
  }, [isReady, ref, sheet.id, onStand, onLeave]);
  return (
    <div className="full-page__sheet" ref={box} data-is={is} inert={is !== 'shown'}>
      <iframe className="full-page__frame" ref={ref} src={src ?? undefined} title={title} />
    </div>
  );
}
