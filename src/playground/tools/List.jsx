import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { link } from './address.js';
import { BACK } from './back.js';
import { countOf, partsOf } from './pieces.js';
import { FIRST_PAGE, PAGES } from './places.js';
import { isNew } from './seen.js';
import { onlyStudied } from './studied.js';
import { leaveWord } from '#studies/showPart.js';
import './list.css';

/** Where a part is opened: its first piece, on the page one comes from. */
export const addressOf = ({ page, pieces: [{ name, homes }] }) => `/playground/${name}${homes[0].startsWith(`${page}/`) ? '' : `?page=${page}`}`;

const wordsOf = (part) => [part.name, part.about, PAGES[part.page].name, ...part.pieces.flatMap(({ name, tab, names, versions }) => [name, tab, ...versions, ...Object.values(names)])].join(' ').toLowerCase();

/** The pages of the site, the parts of the one that is open, and a field that finds one by any of its words. */
export function List({ page, part }) {
  const [words, setWords] = useState('');
  const sought = useDeferredValue(words.trim().toLowerCase());
  const all = useMemo(() => (sought ? Object.keys(PAGES).flatMap(partsOf) : []), [sought]);
  const found = all.filter((one) => sought.split(/\s+/).every((word) => wordsOf(one).includes(word)));
  const list = useRef(null);
  // The one that is open stays in sight in a list longer than the window
  useEffect(() => {
    list.current.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [page, part?.key]);
  return (
    <nav className="list" aria-label="Playground" ref={list}>
      <a className="list__back t-meta" href={BACK}><span className="chevron chevron--back" aria-hidden="true" /> Back to the site</a>
      <a className="list__name t-heading" {...link('/playground')}>Playground</a>
      <input type="search" className="list__field t-body-s" placeholder="Find a part" aria-label="Find a part by its name" value={words} onChange={(e) => setWords(e.target.value)} />
      {sought ? (
        <>
          <Parts parts={found} open={part} says />
          {!found.length && <p className="list__none t-body-s" role="status">Nothing here is called “{words.trim()}”.</p>}
        </>
      ) : (
        Object.entries(PAGES).map(([key, { name }]) => {
          const parts = partsOf(key);
          const isOpen = key === (page ?? FIRST_PAGE);
          return (
            <section key={key} className="list__page">
              <a className="list__one list__one--page t-highlight" {...link(`/playground?page=${key}`)} aria-current={isOpen && page && !part ? 'page' : undefined}>
                {name} {!isOpen && <span className="list__count t-meta">{parts.length}</span>}
              </a>
              {isOpen && <Parts parts={parts} open={part} />}
              {isOpen && <Studied all={onlyStudied(key, parts)} />}
            </section>
          );
        })
      )}
    </nav>
  );
}

/** says: on which page each is */
const Parts = ({ parts, open, says }) => (
  <ul>
    {parts.map((part) => (
      <li key={`${part.page} ${part.key}`}>
        <a className="list__one t-body-s" {...link(addressOf(part))} aria-current={open?.key === part.key && open.page === part.page ? 'page' : undefined}>
          <span>{part.name}{part.pieces.some((piece) => isNew(piece)) && <span className="playground__new t-meta"> new</span>}{says && <span className="list__where t-meta">{PAGES[part.page].name}</span>}</span>
          <span className="list__count t-meta">{countOf(part).n}</span>
        </a>
      </li>
    ))}
  </ul>
);

/** What a page has under study, and no pieces for: it leads there. */
function Studied({ all }) {
  if (!all.length) return null;
  return (
    <>
      <p className="list__title t-meta">Only in its study</p>
      <ul>
        {all.map(({ key, name, n, address, at }) => (
          <li key={key}>
            <a className="list__one list__one--study t-meta" href={address} onClick={() => leaveWord(address, { at, name })}>{name} <span className="list__count">{n}</span></a>
          </li>
        ))}
      </ul>
    </>
  );
}
