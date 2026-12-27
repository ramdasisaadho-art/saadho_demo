import { useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { link, withChanges } from './address.js';
import { Large } from './Large.jsx';
import { nameOfVersion } from './pieces.js';
import { isNew } from './seen.js';
import { Small } from './Small.jsx';
import { Status } from './Status.jsx';
import './versions.css';

/** A version beside others is at least this wide, by what it is, until it is known how wide it is itself (px); and how tall at most. */
const LEAST = { Mark: 180, Part: 214, Section: 440, 'Whole screen': 260 };
const TALL = 640;
/** So small it can still be read and pressed: what is wider has more of the row. */
const READABLE = 0.46;
/** So much wider than the others, and it has the whole row. */
const WIDER = 1.5;
/** Smaller than this it is a picture, and is used large. */
const USABLE = 0.36;

/** A piece's versions beside each other, each to be used where it stands; its name leads to it large. */
export function Beside({ piece, part, look, address, stage, onHear, leads }) {
  const [widths, setWidths] = useState({});
  const known = look.shown.map((version) => widths[version]).filter(Boolean).sort((a, b) => a - b);
  const width = known[Math.floor((known.length - 1) / 2)] ?? 0;
  const isWhole = part.size === 'Whole screen';
  const least = width && !isWhole ? Math.min(LEAST.Section, Math.max(LEAST.Mark, Math.round(width * READABLE))) : (LEAST[part.size] ?? LEAST.Part);
  return (
    <ul className="beside" style={{ '--least': `${least}px` }}>
      {look.shown.map((version) => (
        <One
          key={`${piece.name} ${version}`}
          {...{ piece, version, look, stage }}
          href={withChanges(address, { version, fill: null })}
          leads={leads?.version === version && leads}
          onHear={(what, detail) => onHear(what, detail, version)}
          onWidth={(width) => setWidths((was) => (was[version] === width ? was : { ...was, [version]: width }))}
          isPicture={isWhole}
          isWider={!isWhole && widths[version] > width * WIDER}
        />
      ))}
    </ul>
  );
}

function One({ piece, version, look, stage, href, leads, onHear, onWidth, isPicture, isWider }) {
  const [isTiny, setTiny] = useState(isPicture);
  // As wide as it was before anybody used it: one that opens doesn't move the others
  const isUsed = useRef(false);
  useEffect(() => {
    isUsed.current = false;
  }, [look]);
  const onFit = ({ scale, width }) => {
    if (isUsed.current) return;
    onWidth(width);
    setTiny(isPicture || scale < USABLE);
  };
  const hear = (what, detail) => {
    if (what === 'went' && detail.state !== look.state) isUsed.current = true;
    onHear(what, detail);
  };
  const name = nameOfVersion(piece, version);
  return (
    <li className="beside__one" data-wider={isWider || undefined}>
      <div className="beside__picture" onPointerEnter={() => (isUsed.current = true)}>
        <Small piece={piece} version={version} look={look} tall={TALL} isUsed={!isTiny} join={stage.join} onHear={hear} onFit={onFit} />
        {isTiny && <a className="beside__over" {...link(href)} aria-label={`${name}, large`} />}
      </div>
      <p className="beside__name t-body-s">
        <a className="beside__to" {...link(href)}>{name}</a>
        {isNew(piece, version) && <span className="playground__new t-meta">new</span>}
      </p>
      <p className="beside__said t-meta">
        <Status piece={piece} version={version} />
        {isTiny && <span>Press it to use it large</span>}
      </p>
      {leads && <Leads {...leads} />}
    </li>
  );
}

/** One version large, and small pictures of all of them over it. */
export function OneLarge({ piece, part, look, address, stage, onHear, leads }) {
  const [version] = look.shown;
  const { versions } = piece;
  const [scale, setScale] = useState(null);
  const onFit = useCallback((fit) => setScale(fit.scale), []);
  const hear = (what, detail) => onHear(what, detail, version);
  const row = useRef(null);
  // The one on show stays in sight in a long row
  useEffect(() => {
    row.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }, [version]);
  return (
    <>
      {versions.length > 1 && !look.fills && (
        <ul className="row" ref={row} onKeyDown={alongRow}>
          {versions.map((one) => (
            <li key={`${piece.name} ${one}`} className="row__one">
              <a className="row__to" {...link(withChanges(address, { version: one }))} aria-current={one === version || undefined}>
                <Small piece={piece} version={one} look={{ ...look, way: null, room: 'as here' }} className="row__picture" />
                <span className="row__name t-meta">{nameOfVersion(piece, one)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className={cx('one-large', look.fills && 'one-large--fills')}>
        <div className="one-large__head">
          <h2 className="t-highlight">{nameOfVersion(piece, version)}</h2>
          {version && <Status piece={piece} version={version} isLink />}
          <span className="one-large__size t-meta">{scale && sized(scale)}</span>
          <a className="playground__link t-meta" {...link(withChanges(address, { fill: look.fills ? null : 1, version }))}>{look.fills ? 'Back to the list' : 'Fill the window'}</a>
        </div>
        <Large key={piece.name} size={part.size} {...{ piece, version, look, onFit }} join={stage.join} onHear={hear} />
        {leads && <Leads {...leads} />}
      </div>
    </>
  );
}

const sized = (scale) => (Math.abs(scale - 1) < 0.03 ? 'its real size' : scale > 1 ? `${Math.round(scale * 10) / 10} times its real size` : `at ${Math.round(scale * 100)} % of its real size`);

/** Left and right through the row. */
function alongRow(e) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const all = [...e.currentTarget.querySelectorAll('a')];
  const to = all[all.indexOf(e.target) + step];
  if (!to) return;
  e.preventDefault();
  to.focus();
  to.click();
}

/** What was pressed is a link: where it goes on a page. */
const Leads = ({ to }) => <p className="leads t-meta" role="status">On the page this leads to <a className="playground__link" href={to}>{to.length > 60 ? `${to.slice(0, 58)}…` : to}</a></p>;
