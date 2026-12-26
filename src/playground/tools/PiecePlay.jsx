import './asIf.js';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NO_THEME } from '#studies/choiceGroups.js';
import { useKeysOrPointer } from '#studies/useKeysOrPointer.js';
import { BACK } from './back.js';
import { NO_ROOM, sayState, useLook } from './look.js';
import { pieceNamed } from './pieces.js';
import { markSeen } from './seen.js';
import { Stages } from './Stages.jsx';
import { Tools } from './Tools.jsx';
import { Versions } from './Versions.jsx';
import './piece-play.css';

/** One piece's page: the piece, large, and the tools to look at it by. */
export default function PiecePlay({ name }) {
  const [{ piece, wrong }, set] = useState({});
  useEffect(() => {
    pieceNamed(name).then((found) => set({ piece: found }), (error) => {
      console.error(error);
      set({ wrong: error.message });
    });
  }, [name]);
  if (wrong) return <p className="tool tool-page piece-play__wrong t-body">{wrong}</p>;
  return piece ? <Play piece={piece} /> : null;
}

function Play({ piece }) {
  const look = useLook(piece);
  const frame = useRef(null);
  const [first] = look.states;
  useTheme(look.theme.current);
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
    <main id="main" className="tool-page piece-play">
      <Head piece={piece} look={look} />
      <div className="piece-play__stage">
        {look.room === NO_ROOM && !piece.screen ? <Stages piece={piece} look={look} /> : <Room width={look.room} frame={frame} />}
      </div>
      <Tools look={look} move={move} tell={tell} />
    </main>
  );
}

/** What it is, where it stands, and which of its versions are on show. */
function Head({ piece, look }) {
  const { name, title, about, status, places } = piece;
  const head = useRef(null);
  useKeysOrPointer(head);
  return (
    <header className="tool play-tool piece-play__head" ref={head}>
      <nav className="piece-play__ways">
        <a className="tool__press tool__quiet t-meta" href={`/playground#${name}`}>
          <span className="tool__chevron tool__chevron--back" aria-hidden="true" /> Playground
        </a>
        <a className="tool__press tool__quiet t-meta" href={BACK}>The site</a>
      </nav>
      <h1 className="tool__title">{title}</h1>
      {about && <p className="piece-play__about t-meta tool__quiet">{about}</p>}
      <div className="piece-play__places">
        <p className="status t-meta" data-status={status}>{status}{places.length ? ':' : status === 'Being tried' && ' here'}</p>
        {places.map(({ version, address, isSite }) => (
          <a key={`${version} ${address}`} className="tool__press piece-play__place t-meta" href={address}>
            {[version, isSite ? 'on the page' : 'in its study'].filter(Boolean).join(', ')}
            <span className="tool__chevron" aria-hidden="true" />
          </a>
        ))}
      </div>
      {look.versions.length > 1 && <Versions look={look} isOne={piece.screen} />}
    </header>
  );
}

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
