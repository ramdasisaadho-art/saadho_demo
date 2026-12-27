import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { link, useAddress, withChanges, write } from '../../playground/tools/address.js';
import { usePieces } from '../../playground/tools/pieces.js';
import { useStage } from '../../playground/tools/useStage.js';
import { About } from './About.jsx';
import { hrefOf, isLarge, isSmall, NARROW, seenOf } from './look.js';
import { Show } from './Show.jsx';
import { Versions } from './Versions.jsx';
import './card-page.css';

/**
 * A card, open: the component at work, which stays in sight; under it what is different in this version, all the versions, and, beside them where there is
 * room, what is said about it (children, talk/Talk.jsx). A task alone has only that.
 * version: the one of its versions on show, or null;  back: the list one came from, { is, address }
 */
export function CardPage({ card, version, back, children }) {
  const { name, about } = card;
  return (
    <article className="card-page" data-alone={version ? undefined : ''}>
      <header className="card-page__head">
        <a className="card-page__back t-body-s" {...link(back.address)}><span className="chevron chevron--back" aria-hidden="true" /> {back.is === 'components' ? 'Components' : 'Board'}</a>
        <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
        {about && <p className="card-page__about t-body-s">{about}</p>}
      </header>
      {version ? <Component card={card} version={version}>{children}</Component> : <div className="card-page__talk">{children}</div>}
    </article>
  );
}

function Component({ card, version, children }) {
  const { piece: name, version: own } = version;
  const piece = usePieces()[name];
  const address = useAddress();
  const isNarrow = useMediaQuery(NARROW);
  const look = useMemo(() => seenOf(address, piece, own, isNarrow), [address, piece, own, isNarrow]);
  const stage = useStage();
  const { tell, anew } = stage;

  // Where what was pressed in it leads on a page: nothing goes there from here
  const [leads, setLeads] = useState(null);
  useEffect(() => setLeads(null), [address]);
  const onHear = useCallback((what, detail) => {
    if (what === 'leads') setLeads(detail.to);
    // A press that a component tells of takes it to the same state on every screen
    if (what === 'went') write({ state: detail.state, way: null });
  }, []);
  // Once more what it is about; or, of one that plays nothing, as it was at first
  const { way, ownWay } = look;
  const again = useCallback(() => {
    if (way) tell('again');
    else if (ownWay) write({ state: null, way: null });
    else anew();
  }, [way, ownWay, tell, anew]);
  // One screen by itself takes the window; the page comes to it from further down
  const show = useRef(null);
  const large = isLarge(look, isNarrow);
  useEffect(() => {
    if (large && show.current.getBoundingClientRect().bottom > window.innerHeight) show.current.scrollIntoView({ behavior: 'smooth' });
  }, [large]);
  const viewOf = (view) => withChanges(address, { room: view });
  return (
    <>
      <div className="card-page__show" ref={show} data-large={large || undefined}>
        <Show {...{ piece, look, stage, address, onHear }} version={own} hrefOf={viewOf} />
      </div>
      <div className="card-page__under">
        <div className="card-page__versions">
          <About {...{ card, version, look, leads, again, viewOf, isNarrow }} isSmall={isSmall(piece)} />
          <Versions card={card} open={version} hrefOf={(id) => hrefOf(card, id, address, version)} again={again} />
        </div>
        <div className="card-page__talk">{children}</div>
      </div>
    </>
  );
}
