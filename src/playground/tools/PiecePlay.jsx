import { useEffect, useMemo, useState } from 'react';
import { leaveWord } from '#studies/showPart.js';
import { link, withChanges, write } from './address.js';
import { lookOf } from './look.js';
import { ON_SITE, standingOf } from './piece.js';
import { countOf, isOnSite } from './pieces.js';
import { pageOf, PAGES } from './places.js';
import { isNew, markSeen } from './seen.js';
import { SizeSign } from './SizeSign.jsx';
import { studyOf } from './studied.js';
import { Tools } from './Tools.jsx';
import { useStage } from './useStage.js';
import { Beside, OneLarge } from './Versions.jsx';
import './piece-play.css';

/** One part of a page, with the pieces made for it: what it is, how large, where it is seen; and the piece one looks at. */
export function PiecePlay({ piece, part, address, map }) {
  const look = useMemo(() => lookOf(new URLSearchParams(address.split('?')[1]), piece), [address, piece]);
  const stage = useStage();
  // Beside each other one of them may have gone its own way: no state is that of all of them then
  const [hasGone, setGone] = useState(false);
  const [leads, setLeads] = useState(null);
  useEffect(() => {
    setGone(false);
    setLeads(null);
  }, [address]);
  useEffect(() => markSeen(piece, look.shown), [piece, look.shown]);

  const unlessOwn = (state) => (state === look.ownState ? null : state);
  const chooseState = (state) => {
    if (state === look.state && !look.way) stage.anew();
    else write({ state: unlessOwn(state), way: null, over: null });
    setGone(false);
    setLeads(null);
  };
  const onHear = (what, { state, to }, version) => {
    if (what === 'leads') setLeads({ version, to });
    if (what !== 'went') return;
    if (look.isLarge) write({ state: unlessOwn(state), way: null, over: null });
    // Some say where they are as they come to it
    else if (state !== look.state) setGone(true);
  };
  const shown = { piece, part, look, address, stage, onHear, leads };
  return (
    <>
      {!look.fills && <Head piece={piece} part={part} look={look} address={address} map={map} />}
      <div className="piece-play" data-fills={look.fills || undefined}>{look.isLarge ? <OneLarge {...shown} /> : <Beside {...shown} />}</div>
      <Tools look={look} piece={piece} hasGone={hasGone} chooseState={chooseState} tell={stage.tell} />
    </>
  );
}

function Head({ piece, part, look, address, map }) {
  const { name, about, size, width, site, pieces } = part;
  const own = piece.about ?? about;
  const alsoOn = piece.homes.map((home) => home.split('/')[0]).filter((page) => page !== part.page);
  return (
    <header className="piece-head">
      <a className="piece-head__back t-body-s" {...link(`/playground?page=${part.page}`)}><span className="chevron chevron--back" aria-hidden="true" /> {PAGES[part.page].name}</a>
      <div className="piece-head__what">
        <div className="piece-head__words">
          <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
          {own && <p className="piece-head__about t-body-s">{own}</p>}
          <p className="piece-head__facts t-meta">
            {size && <span className="piece-head__size"><SizeSign size={size} /> {size} <span className="playground__quiet">{width}</span></span>}
            <Ways piece={piece} part={part} />
          </p>
          {site && !pieces.some(isOnSite) && <p className="piece-head__site t-meta"><span className="status" data-status="site">On the site</span> stands another: {site}.</p>}
          {alsoOn.length > 0 && <p className="playground__quiet t-meta">Also on: {alsoOn.map((page) => PAGES[page].name).join(', ')}</p>}
        </div>
        {map}
      </div>
      <Pieces piece={piece} part={part} look={look} address={address} />
    </header>
  );
}

/** To where it stands on the site, and to what else is tried for it. */
function Ways({ piece, part }) {
  const { address } = PAGES[part.page];
  const seen = piece.versions.map((version) => standingOf(piece, version)).filter(({ status }) => status === ON_SITE).map((one) => one.address);
  const onSite = seen.find((one) => pageOf(one) === part.page) ?? seen[0] ?? address;
  const { address: study, more } = studyOf(part);
  const word = { at: part.at, name: part.name, scroll: part.scroll };
  return (
    <>
      <a className="playground__link" href={onSite} onClick={() => leaveWord(onSite, word)}>See it on the page</a>
      {study && <a className="playground__link" href={study} onClick={() => leaveWord(study, word)}>{more ? `${more} more in its study` : 'Its study'}</a>}
    </>
  );
}

/** The pieces of the part, a word for each; and how one looks at the versions. */
function Pieces({ piece, part, look, address }) {
  const { pieces } = part;
  if (pieces.length === 1 && piece.versions.length < 2) return null;
  const page = piece.homes[0].startsWith(`${part.page}/`) ? null : part.page;
  const hrefOf = ({ name, homes }) => withChanges(`/playground/${name}`, { page: homes[0].startsWith(`${part.page}/`) ? null : part.page });
  return (
    <div className="piece-tabs">
      {pieces.length > 1 ? (
        <nav className="piece-tabs__all" aria-label={`Made for ${part.name}`}>
          {pieces.map((one) => (
            <a key={one.name} className="piece-tabs__one t-body-s" {...link(hrefOf(one))} aria-current={one === piece ? 'page' : undefined}>
              {one.tab} <span className="playground__quiet t-meta">{one.versions.length || 1}</span>
              {isNew(one) && <span className="playground__new t-meta">new</span>}
            </a>
          ))}
        </nav>
      ) : (
        <p className="piece-tabs__count playground__quiet t-body-s">{countOf(part).said}</p>
      )}
      {piece.versions.length > 1 && (
        <span className="pills" role="group" aria-label="How they are shown">
          <a className="pills__one t-meta" {...link(withChanges(address, { version: look.shown[0], page }))} aria-current={look.isLarge || undefined}>One large</a>
          <a className="pills__one t-meta" {...link(withChanges(address, { version: null, page }))} aria-current={!look.isLarge || undefined}>Side by side</a>
        </span>
      )}
    </div>
  );
}
