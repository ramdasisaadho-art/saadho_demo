import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { go, link, useAddress, withChanges, write } from '../../playground/tools/address.js';
import { usePieces } from '../../playground/tools/pieces.js';
import { useStage } from '../../playground/tools/useStage.js';
import { Talk } from '../talk/Talk.jsx';
import { About } from './About.jsx';
import { hrefOf, isLarge, isSmall, NARROW, seenOf } from './look.js';
import { Show } from './Show.jsx';
import { Versions } from './Versions.jsx';
import './card-page.css';

/** In these Esc is for what is written or looked at. */
const TAKES_ESC = 'input, textarea, select, dialog';

/**
 * A card, open: the component at work, which stays in sight; under it what is different in this version, what is asked and where one answers, and all the
 * versions; beside each other where there is room. A task alone has only what is asked and was said.
 * task: the one of its tasks beside it, or null;  version: the one of its versions on show, or null;  back: the list one came from, { is, address }
 */
export function CardPage({ card, task, version, back }) {
  const { name, about } = card;
  const list = back.address;
  useEffect(() => {
    const leave = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.target.closest?.(TAKES_ESC)) return;
      e.preventDefault();
      go(list);
    };
    window.addEventListener('keydown', leave);
    return () => window.removeEventListener('keydown', leave);
  }, [list]);
  return (
    <article className="card-page" data-alone={version ? undefined : ''}>
      <header className="card-page__head">
        <a className="card-page__back t-body-s" {...link(list)}><span className="chevron chevron--back" aria-hidden="true" /> {back.is === 'components' ? 'Components' : 'Board'}</a>
        <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
        {about && <p className="card-page__about t-body-s">{about}</p>}
      </header>
      {version ? <Component card={card} task={task} version={version} /> : <div className="card-page__under"><Talk card={card} task={task} version={null} /></div>}
    </article>
  );
}

function Component({ card, task, version }) {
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
  const under = useRef(null);
  const toVersions = () => under.current.querySelector('.versions').scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const viewOf = (view) => withChanges(address, { room: view });
  return (
    <>
      <div className="card-page__show board__paper" ref={show} data-large={large || undefined}>
        <Show {...{ piece, look, isNarrow, stage, address, onHear }} version={own} versions={card.versions} hrefOf={viewOf} />
      </div>
      <div className="card-page__under" ref={under}>
        <About {...{ card, version, look, leads, again, viewOf, isNarrow }} isSmall={isSmall(piece)} toVersions={isNarrow && card.versions.length > 1 ? toVersions : null} />
        <Talk card={card} task={task} version={version}>
          <Versions card={card} open={version} hrefOf={(id) => hrefOf(card, id, address, version)} again={again} />
        </Talk>
      </div>
    </>
  );
}
