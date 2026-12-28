import { useEffect, useMemo, useRef, useState } from 'react';
import { useAddress, write } from './address.js';
import { FullPage } from './FullPage.jsx';
import { List } from './List.jsx';
import { FULL, isWholePage } from './look.js';
import { PageMap } from './PageMap.jsx';
import { PageParts } from './PageParts.jsx';
import { PiecePlay } from './PiecePlay.jsx';
import { partOf, partsOf, usePieces } from './pieces.js';
import { FIRST_PAGE, PAGES } from './places.js';
import { onlyStudied } from './studied.js';
import './playground.css';
import './words.css';

/**
 * /playground: at the left the pages of the site and the parts of the one that is open, at the right one component at a time, with
 * its alternatives; or the page itself, with its parts outlined. Everything the address says: /playground/<piece> (look.js), /playground?page=talk.
 */
export default function Playground() {
  const address = useAddress();
  const pieces = usePieces();
  const [path, asked] = address.split('?');
  const params = new URLSearchParams(asked);
  const name = decodeURIComponent(path.split('/')[2] ?? '');
  const piece = pieces[name];
  const part = piece ? partOf(piece, params.get('page')) : null;
  const saidPage = PAGES[params.get('page')] ? params.get('page') : null;
  const page = part?.page ?? saidPage ?? FIRST_PAGE;
  const parts = useMemo(() => partsOf(page), [page, pieces]); // eslint-disable-line react-hooks/exhaustive-deps
  const outlined = useMemo(() => [...parts, ...onlyStudied(page, parts)], [page, parts]);
  const [lit, point] = useState(null);
  const [slot, setSlot] = useState(null);
  const main = useRef(null);
  const place = part?.key ?? (name || page);
  const isFull = Boolean(piece) && params.get('room') === FULL && isWholePage(piece);
  const fills = piece && params.get('fill') === '1';

  // To another part: from its top, and the keyboard goes along where what it was on is gone
  const last = useRef(place);
  useEffect(() => {
    document.title = `${part?.name ?? PAGES[page].name} · Playground · Saadho`;
    if (last.current === place) return;
    last.current = place;
    point(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement === document.body) main.current.querySelector('h1')?.focus({ preventScroll: true });
  }, [place, page, part]);

  // Back from the full page: the keyboard is on the way to it
  const wasFull = useRef(isFull);
  useEffect(() => {
    if (wasFull.current && !isFull) main.current.querySelector('[data-to-full]')?.focus({ preventScroll: true });
    wasFull.current = isFull;
  }, [isFull]);

  useEffect(() => {
    if (!fills) return undefined;
    const leave = (e) => e.key === 'Escape' && !e.defaultPrevented && write({ fill: null });
    window.addEventListener('keydown', leave);
    return () => window.removeEventListener('keydown', leave);
  }, [fills]);

  if (isFull) return <FullPage key={name} piece={piece} address={address} />;

  const hasMap = !fills && (part ? part.at : !name);
  const map = hasMap ? <div className="map-slot" data-small={part ? '' : undefined} ref={setSlot} /> : null;
  const where = part && <div className="piece__where">{map}</div>;
  return (
    <div className="playground" data-in={name || saidPage ? '' : undefined} data-fills={fills ? '' : undefined}>
      {!fills && <List page={page} part={part} />}
      <main id="main" className="playground__main" ref={main}>
        {part ? (
          <PiecePlay piece={piece} part={part} address={address} where={where} />
        ) : name ? (
          <p className="playground__none t-body" role="status">There is no piece called “{name}”: no folder src/playground/{name} with a piece.jsx in it.</p>
        ) : (
          <PageParts key={page} page={page} parts={parts} lit={lit} onPoint={point} map={map} />
        )}
        {!fills && <PageMap key={`map of ${page}`} page={page} parts={outlined} part={part} piece={piece} slot={hasMap ? slot : null} lit={lit} onPoint={point} />}
      </main>
    </div>
  );
}
