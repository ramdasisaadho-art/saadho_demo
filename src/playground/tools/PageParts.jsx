import { link } from './address.js';
import { addressOf } from './List.jsx';
import { CloseUp } from './CloseUp.jsx';
import { lookOf } from './look.js';
import { PAGES } from './places.js';
import { isNew } from './seen.js';
import { onlyStudied } from './studied.js';
import { leaveWord } from '#studies/showPart.js';
import './page-parts.css';

const asItIs = new URLSearchParams();

/** A page of the site: its parts, beside its picture (PageMap.jsx). To point at one lights it there, and the other way round. */
export function PageParts({ page, parts, lit, onPoint, map }) {
  const { name, address, says } = PAGES[page];
  const isHere = ({ at, seen }) => at && !seen;
  const studied = onlyStudied(page, parts);
  return (
    <>
      <header className="page-head">
        <a className="playground__up t-body-s" {...link('/playground')}><span className="chevron chevron--back" aria-hidden="true" /> All pages</a>
        <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
        <p className="page-head__says t-body-s">{says ?? <a className="page-head__to" href={address}>saadho.org{address}</a>}</p>
      </header>
      <div className="page-sheet">
        {map}
        <div className="page-parts" onPointerLeave={() => onPoint(null)}>
          <Rows parts={parts.filter(isHere)} {...{ lit, onPoint }} />
          <Rows title={page === 'every' ? 'All over the site' : 'Not there at first'} parts={parts.filter((part) => !isHere(part))} {...{ lit, onPoint }} />
          {studied.length > 0 && (
            <>
              <h2 className="page-parts__title t-meta">Only in its study</h2>
              <ul className="page-parts__studied">
                {studied.map(({ key, name: called, address: study, at }) => (
                  <li key={key} data-lit={lit === key || undefined} onPointerEnter={() => onPoint(key)}>
                    <a className="playground__link t-body-s" href={study} onClick={() => leaveWord(study, { at, name: called })} onFocus={() => onPoint(key)}>{called}</a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Rows({ title, parts, lit, onPoint }) {
  if (!parts.length) return null;
  return (
    <>
      {title && <h2 className="page-parts__title t-meta">{title}</h2>}
      <ul>
        {parts.map((part) => {
          const { key, name, seen, pieces } = part;
          const [piece] = pieces;
          return (
            <li key={key}>
              <a className="page-part-row" {...link(addressOf(part))} data-lit={lit === key || undefined} onPointerEnter={() => onPoint(key)} onFocus={() => onPoint(key)}>
                <CloseUp piece={piece} version={piece.versions[0]} look={lookOf(asItIs, piece)} isPicture inset={6} className="page-part-row__picture" />
                <span>
                  <span className="page-part-row__name t-highlight">{name}{pieces.some((one) => isNew(one)) && <span className="playground__new t-meta"> new</span>}</span>
                  {seen && <span className="page-part-row__said t-meta">{seen[0].toUpperCase() + seen.slice(1)}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
