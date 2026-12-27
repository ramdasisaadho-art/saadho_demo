import { useEffect, useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { go } from '../../playground/tools/address.js';
import { NOT_PICKED, ON_SITE } from '../../playground/tools/piece.js';
import { usePieces } from '../../playground/tools/pieces.js';
import { chooses } from '../address.js';
import { Still } from '../Still.jsx';
import './versions.css';

/** What the arrow keys do something else in. */
const TAKES_KEYS = 'input, textarea, select, [contenteditable], [role="slider"], [role="dialog"], [role="tablist"], dialog, video, audio';

/**
 * Everything that was made for this part of the site, small, with what is different in each. A press brings one onto the screens, and on the one that is there
 * plays it again; the arrow keys go from one to the next. What was made together stands together under one line with its name: first
 * what is on the site, last what was not picked.
 */
export function Versions({ card, open, hrefOf, again }) {
  const pieces = usePieces();
  const groups = useMemo(() => [...Map.groupBy(card.versions, ({ piece }) => piece)], [card.versions]);
  const list = useRef(null);
  const latest = useRef(null);
  latest.current = { ids: groups.flatMap(([, all]) => all.map(({ id }) => id)), open: open.id, hrefOf };

  useEffect(() => {
    const step = (e) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!by || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.target.closest?.(TAKES_KEYS)) return;
      const { ids, open: now, hrefOf: to } = latest.current;
      const next = ids[ids.indexOf(now) + by];
      if (!next) return;
      e.preventDefault();
      go(to(next), { isStep: false });
      const one = list.current.querySelector(`[data-id="${CSS.escape(next)}"]`);
      if (list.current.contains(document.activeElement)) one.focus({ preventScroll: true });
      one.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    window.addEventListener('keydown', step);
    return () => window.removeEventListener('keydown', step);
  }, []);
  // In one row (versions.css) the one on show is brought to the middle; the page itself stays where it is
  const isFirst = useRef(true);
  useEffect(() => {
    const row = list.current;
    const one = row?.querySelector('[aria-current]').parentElement;
    if (one) row.scrollTo({ left: one.offsetLeft - (row.clientWidth - one.offsetWidth) / 2, behavior: isFirst.current ? 'instant' : 'smooth' });
    isFirst.current = false;
  }, [open.id]);

  if (card.versions.length < 2) return null;
  return (
    <section className="versions" ref={list} aria-label="Versions">
      {groups.map(([piece, all]) => (
        <ul key={piece} className="versions__group" aria-label={pieces[piece].tab}>
          {all.map((one, i) => (
            <li key={one.id} className={cx('versions__one', i === all.length - 1 && 'is-last')}>
              {groups.length > 1 && <p className="versions__of t-meta">{i === 0 && pieces[piece].tab}</p>}
              <Version version={one} isOpen={one.id === open.id} href={hrefOf(one.id)} again={again} />
            </li>
          ))}
        </ul>
      ))}
    </section>
  );
}

function Version({ version: { id, piece, version, name, note, standing: { status } }, isOpen, href, again }) {
  const to = chooses(href);
  const own = isOpen ? { href, onClick: (e) => (e.preventDefault(), again()) } : to;
  return (
    <a className="versions__to" data-id={id} {...own} aria-current={isOpen || undefined} data-aside={status === NOT_PICKED || undefined}>
      <Still piece={piece} version={version} />
      <span className="versions__name t-body-s">{name}</span>
      {(status === ON_SITE || status === NOT_PICKED) && <span className="versions__status t-meta" data-site={status === ON_SITE || undefined}>{status}</span>}
      {note && <span className="versions__note t-meta">{note}</span>}
    </a>
  );
}
