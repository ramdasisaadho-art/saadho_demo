import './asIf.js';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NO_THEME } from '#studies/choiceGroups.js';
import { BACK } from './back.js';
import { NO_ROOM, sayState, useLook } from './look.js';
import { pieceNamed, titleOf } from './pieces.js';
import { Stages } from './Stages.jsx';
import { Tools } from './Tools.jsx';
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
  if (wrong) return <p className="piece-play__wrong t-body">{wrong}</p>;
  return piece ? <Play piece={piece} /> : null;
}

function Play({ piece }) {
  const look = useLook(piece);
  const frame = useRef(null);
  const [first] = look.states;
  useTheme(look.theme.current);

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
    <main id="main" className="piece-play">
      <header className="piece-play__head">
        <a className="piece-play__back t-meta" href="/playground">Playground</a>
        <h1 className="t-heading">{titleOf(piece.name)}</h1>
        <a className="piece-play__back t-meta" href={BACK}>Back to the site</a>
        {piece.about && <p className="piece-play__about t-body-s">{piece.about}</p>}
      </header>
      <div className="piece-play__stage">
        {look.room === NO_ROOM && !piece.screen ? <Stages piece={piece} look={look} /> : <Room width={look.room} frame={frame} />}
      </div>
      <Tools look={look} move={move} tell={tell} />
    </main>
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
