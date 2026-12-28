import { useEffect, useRef, useState } from 'react';
import { link } from './address.js';
import { CloseUp } from './CloseUp.jsx';
import { ON_SITE, standingOf } from './piece.js';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import { useSize } from './useSize.js';
import './alternatives.css';

/** Round a picture, and its name under it, on one line or, half as wide, on two (px). */
const GAP = 12;
const NAME = [24, 40];

/** Under each other or two in a row: whichever draws a thing of that shape (wide by tall) larger. */
function columnsFor(count, shape, { width, height }) {
  const wide = [1, 2].map((columns) => {
    const each = Math.ceil(count / columns);
    return Math.min((width - GAP * (columns - 1)) / columns, ((height - GAP * (each - 1)) / each - NAME[columns - 1]) * shape);
  });
  return wide[1] > wide[0] ? 2 : 1;
}

/** A piece's versions, small, each alone. A press brings one large, and plays it; on the one that is there, it plays again. */
export function Alternatives({ piece, look, hrefOf, again }) {
  const { version } = look;
  const list = useRef(null);
  const room = useSize(list);
  const [shape, setShape] = useState(1.6);
  const columns = room ? columnsFor(piece.versions.length, shape, room) : 1;
  // The one on show stays in sight where there are many
  useEffect(() => {
    list.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }, [version]);
  return (
    <ul className="alternatives no-bar" ref={list} style={{ '--columns': columns, '--rows': Math.ceil(piece.versions.length / columns) }} aria-label="Alternatives" onKeyDown={along}>
      {piece.versions.map((one) => (
        <Alternative key={`${piece.name} ${one}`} {...{ piece, look }} version={one} onShape={one === piece.versions[0] ? setShape : undefined} isShown={one === version} to={one === version ? { href: hrefOf(one), onClick: (e) => (e.preventDefault(), again()) } : link(hrefOf(one))} />
      ))}
    </ul>
  );
}

function Alternative({ piece, version, look, isShown, to, onShape }) {
  // The one that is large plays there
  const [hasPointer, setPointer] = useState(false);
  return (
    <li className="alternatives__one">
      <a className="alternatives__to" {...to} aria-current={isShown || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setPointer(true)} onPointerLeave={() => setPointer(false)}>
        <CloseUp piece={piece} version={version} look={{ ...look, state: look.ownState }} isPicture hasPointer={hasPointer && !isShown} inset={7} onShape={onShape} className="alternatives__picture" />
        <span className="alternatives__name t-meta" data-site={standingOf(piece, version).status === ON_SITE || undefined}>
          {nameOfVersion(piece, version)}{isNew(piece, version) && <span className="playground__new"> new</span>}
        </span>
      </a>
    </li>
  );
}

/** The arrow keys go from one to the next. */
function along(e) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  const all = [...e.currentTarget.querySelectorAll('a')];
  const to = all[all.indexOf(e.target) + step];
  if (!to) return;
  e.preventDefault();
  to.focus();
  to.click();
}
