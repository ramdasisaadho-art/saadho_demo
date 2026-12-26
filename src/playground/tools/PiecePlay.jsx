import './asIf.js';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { NO_THEME } from '#studies/choiceGroups.js';
import { cx } from '#lib/cx.js';
import { NO_ROOM, sayState, useLook } from './look.js';
import { byStanding, PIECE_NAMES, pieceNamed, toldOf } from './pieces.js';
import { markSeen } from './seen.js';
import { Stages } from './Stages.jsx';
import { Status } from './Status.jsx';
import { Tools } from './Tools.jsx';
import { useGoToWhatMoves } from './useGoToWhatMoves.js';
import './piece-play.css';

/** One piece's page: the piece, large, and the tools to look at it by. came: CollectionPage.astro's */
export default function PiecePlay({ name, came }) {
  const [{ piece, wrong }, set] = useState({});
  useEffect(() => {
    pieceNamed(name).then((found) => set({ piece: found }), (error) => {
      console.error(error);
      set({ wrong: error.message });
    });
  }, [name]);
  if (wrong) return <p className="piece-play__wrong t-body">{wrong}</p>;
  return piece ? <Play piece={piece} came={came} /> : null;
}

function Play({ piece, came }) {
  const look = useLook(piece);
  const frame = useRef(null);
  const stage = useRef(null);
  const [first] = look.states;
  useTheme(look.theme.current);
  useGoToWhatMoves(stage, look.hasTools ? look.way : null);
  useEffect(() => {
    if (look.hasTools) markSeen(piece.name);
  }, [look.hasTools, piece.name]);

  const tell = useCallback((what, detail) => (frame.current?.contentWindow ?? window).dispatchEvent(new CustomEvent(`playground:${what}`, { detail })), []);
  const move = useCallback((state) => {
    tell('begin');
    sayState(state, first);
  }, [tell, first]);
  // A press on the piece itself
  useEffect(() => {
    const go = (e) => move(e.detail);
    window.addEventListener('playground:go', go);
    return () => window.removeEventListener('playground:go', go);
  }, [move]);

  if (!look.hasTools) return <main id="main"><Stages piece={piece} look={look} /></main>;
  return (
    <main id="main" className="piece-play" data-wide={piece.wide}>
      <Head piece={piece} came={came} />
      <div className="piece-play__stage" ref={stage}>
        {look.room === NO_ROOM && !piece.screen ? <Stages piece={piece} look={look} /> : <Room width={look.room} frame={frame} />}
      </div>
      <Tools look={look} move={move} tell={tell} />
    </main>
  );
}

/** What it is and where it stands; the way back to the collection, and on to its neighbours in the group. */
function Head({ piece, came }) {
  const { name, title, about, group } = piece;
  const [before, after] = useMemo(() => {
    const own = PIECE_NAMES.map(toldOf).filter((one) => one.group === group).sort(byStanding(came));
    const at = own.findIndex((one) => one.name === name);
    return [own[at - 1], own[at + 1]];
  }, [name, group, came]);
  return (
    <header className="piece-play__head">
      <nav className="piece-play__ways t-body-s" aria-label="Playground">
        <a href={`/playground#${name}`}><Chevron isBack /> Playground</a>
        <span className="piece-play__group">{group}</span>
        {before && <a href={`/playground/${before.name}`} rel="prev" aria-label={`Before it: ${before.title}`}><Chevron isBack /> <span className="piece-play__near">{before.title}</span></a>}
        {after && <a href={`/playground/${after.name}`} rel="next" aria-label={`After it: ${after.title}`}><span className="piece-play__near">{after.title}</span> <Chevron /></a>}
      </nav>
      <h1 className="t-title">{title}</h1>
      {about && <p className="piece-play__about t-body">{about}</p>}
      <Status piece={piece} every />
    </header>
  );
}

const Chevron = ({ isBack }) => <span className={cx('tool__chevron', isBack && 'tool__chevron--back')} aria-hidden="true" />;

/** The site's theme on this page, as Study puts it on a study's. */
function useTheme(theme) {
  useLayoutEffect(() => {
    if (theme === NO_THEME) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
}

/** A room of its own, of whatever width: this same page without its tools, on a screen of its own, so
    that the piece's media queries and what it measures are that screen's. It follows the address. */
function Room({ width, frame }) {
  const { search } = window.location;
  const [src] = useState(insideAddress);
  const follow = useCallback(() => {
    const { location, history, dispatchEvent } = frame.current.contentWindow;
    if (location.href === 'about:blank' || location.href === insideAddress()) return;
    history.replaceState(null, '', insideAddress());
    dispatchEvent(new PopStateEvent('popstate'));
  }, [frame]);
  useEffect(follow, [follow, search]);
  return <iframe className="piece-play__room" ref={frame} src={src} width={width === NO_ROOM ? '100%' : width} title="The component, on a screen of its own" onLoad={follow} />;
}

const insideAddress = () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('room');
  url.searchParams.set('tools', '0');
  return url.href;
};
