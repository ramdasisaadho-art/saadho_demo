import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { link, withChanges, write } from './address.js';
import { Alternatives } from './Alternatives.jsx';
import { CloseUp } from './CloseUp.jsx';
import { isWholePage, lookOf, REAL } from './look.js';
import { More } from './More.jsx';
import { OnScreen } from './OnScreen.jsx';
import { nameOfVersion, noteOf } from './pieces.js';
import { PAGES } from './places.js';
import { FullPageWay, ScreenChoice } from './ScreenChoice.jsx';
import { isNew, markSeen } from './seen.js';
import { Status } from './Status.jsx';
import { FIRST } from './turns.js';
import { useStage } from './useStage.js';
import './piece-play.css';

/**
 * One component: its name, and where on its page it stands (where); one of its versions, alone, close up or on a screen, with what is
 * different in it; and the others beside it. A press on any of them brings it, and plays what it is about.
 */
export function PiecePlay({ piece, part, address, where }) {
  const look = useMemo(() => lookOf(new URLSearchParams(address.split('?')[1]), piece), [address, piece]);
  const { version, way, state, fills } = look;
  const { join, tell, anew } = useStage();
  const [leads, setLeads] = useState(null);
  useEffect(() => setLeads(null), [address]);
  useEffect(() => markSeen(piece, [version]), [piece, version]);

  const again = useCallback(() => (way ? tell('again') : anew()), [way, tell, anew]);
  // A press on the piece itself has taken it to another state
  const onHear = (what, detail) => {
    if (what === 'leads') setLeads(detail.to);
    if (what === 'went') write({ state: detail.state, way: null, over: null });
  };
  // Another version plays what it is about; or is seen in the state one has chosen, where that is another
  const isOnItsWay = !look.ownWay || look.ownWay.split('.').includes(state) || way;
  const hrefOf = (one) => withChanges(address, { version: one, state: isOnItsWay ? null : state, way: null, over: null });
  const Shown = look.room && look.room !== REAL ? OnScreen : CloseUp;
  const note = noteOf(piece, version);
  return (
    <>
      <div className="piece" data-fills={fills || undefined} data-one={piece.versions.length < 2 || undefined}>
        {!fills && <Head piece={piece} part={part} />}
        {!fills && where}
        <section className="piece__play">
          <div className="piece__stage">
            <Shown key={piece.name} rank={FIRST} {...{ piece, version, look, join, onHear, address }} />
          </div>
          <div className="piece__bar">
            <ScreenChoice look={look} address={address} />
            {isWholePage(piece) && <FullPageWay address={address} />}
            {way && <button type="button" className="piece__again t-meta" onClick={again}><span className="piece__sign" aria-hidden="true" />Play again</button>}
            {fills && <a className="playground__link t-meta" {...link(withChanges(address, { fill: null }))}>Back</a>}
          </div>
          {!fills && (
            <div className="piece__label">
              <h2 className="piece__version t-highlight">{nameOfVersion(piece, version)} <Status piece={piece} version={version} /></h2>
              {note && <p className="piece__note t-body-s">{note}</p>}
              {leads && <Leads to={leads} />}
            </div>
          )}
        </section>
        {!fills && piece.versions.length > 1 && <Alternatives {...{ piece, look, hrefOf, again }} />}
      </div>
      {!fills && <More key={piece.name} {...{ part, look, address, tell }} />}
    </>
  );
}

function Head({ piece, part }) {
  const { name, about, page, pieces } = part;
  const tabs = useRef(null);
  // The one it is stays in sight where they are more than fit
  useEffect(() => {
    const now = tabs.current?.querySelector('[aria-current]');
    if (now) tabs.current.scrollLeft = now.offsetLeft + now.offsetWidth / 2 - tabs.current.clientWidth / 2;
  }, [piece]);
  const hrefOf = ({ name: other, homes }) => withChanges(`/playground/${other}`, { page: homes[0].startsWith(`${page}/`) ? null : page });
  return (
    <header className="piece__head">
      <a className="playground__up t-body-s" {...link(`/playground?page=${page}`)}><span className="chevron chevron--back" aria-hidden="true" /> {PAGES[page].name}</a>
      <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
      <p className="piece__about t-body-s">{piece.about ?? about}</p>
      {pieces.length > 1 && (
        <nav className="piece__tabs no-bar" ref={tabs} aria-label={`Made for ${name}`}>
          {pieces.map((one) => (
            <a key={one.name} className="piece__tab t-body-s" {...link(hrefOf(one))} aria-current={one === piece ? 'page' : undefined}>
              {one.tab}{isNew(one) && <span className="playground__new t-meta"> new</span>}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

/** What was pressed is a link: where it goes on a page. */
const Leads = ({ to }) => <p className="piece__leads t-meta" role="status">On the page this leads to <a className="playground__link" href={to}>{to.length > 60 ? `${to.slice(0, 58)}…` : to}</a></p>;
