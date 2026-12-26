import './asIf.js';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { BACK } from './back.js';
import { grouped, PIECE_NAMES, toldOf, UNSORTED } from './pieces.js';
import { seenPieces } from './seen.js';
import { Small } from './Small.jsx';
import { Status } from './Status.jsx';
import './collection.css';

const idOf = (group) => `group-${group.toLowerCase().replace(/[^a-z]+/g, '-')}`;
const matches = (piece, words) => {
  const said = [piece.name, piece.title, piece.about, piece.group, piece.status, ...piece.places.map((p) => p.version)].join(' ').toLowerCase();
  return words.toLowerCase().split(/\s+/).every((word) => said.includes(word));
};

/**
 * Every component there is, by what it is for, each living in a small frame, with its name, what it is and where it
 * stands. The list of the groups stays at hand, with a field to find one by its name. A press leads to its own page.
 * came: when each came, by its name (CollectionPage.astro)
 */
export default function Collection({ came }) {
  const [words, setWords] = useState('');
  const sought = useDeferredValue(words.trim());
  const pieces = useMemo(() => {
    const seen = seenPieces();
    return PIECE_NAMES.map((name) => ({ ...toldOf(name), isNew: !seen.includes(name) }));
  }, []);
  const groups = grouped(pieces.filter((piece) => matches(piece, sought)), came);
  const here = useGroupInSight(groups);

  // Come back from a piece, one is where it stands
  useEffect(() => {
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);

  return (
    <main id="main" className="collection">
      <header className="collection__head">
        <h1 className="t-title">Playground</h1>
        <a className="collection__back t-body-s" href={BACK}>Back to the site</a>
      </header>
      <nav className="collection__nav" aria-label="Groups">
        <input type="search" className="collection__search t-body-s" placeholder="Find by name" aria-label="Find a component by its name" value={words} onChange={(e) => setWords(e.target.value)} />
        <ul className="collection__groups">
          {groups.map(([name, own]) => (
            <li key={name}>
              <a className="collection__to t-body-s" href={`#${idOf(name)}`} aria-current={name === here || undefined}>
                {name} <span className="collection__count">{own.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="collection__all">
        {groups.map(([name, own]) => (
          <section key={name} className="collection__group" id={idOf(name)} aria-labelledby={`${idOf(name)}-name`} data-group={name}>
            <h2 className="t-title-s" id={`${idOf(name)}-name`}>{name}</h2>
            {name === UNSORTED && <p className="collection__unsorted t-body-s">Say what each is for in its piece.jsx: <code>group: 'Sharing'</code>, or a word of its own.</p>}
            <ul className="collection__pieces">
              {own.map((piece) => <One key={piece.name} piece={piece} />)}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="t-body" role="status">Nothing here is called “{sought}”.</p>}
      </div>
    </main>
  );
}

/** One of them. While the pointer or the keyboard is on a small one, it moves as it does on a page. */
function One({ piece }) {
  const { name, title, about, size, span, isLow, isNew } = piece;
  const [isNear, near] = useState(false);
  return (
    <li className="collection__one" data-span={span} data-low={isLow} id={name} onPointerEnter={() => near(true)} onPointerLeave={() => near(false)} onFocus={() => near(true)} onBlur={() => near(false)}>
      <Small name={name} isPlaying={isNear && size === 'small'} />
      <h3 className="collection__title t-highlight">
        <a className="collection__name" href={`/playground/${name}`}>{title}</a>
        {isNew && <span className="collection__new t-meta">new</span>}
      </h3>
      {about && <p className="collection__about t-body-s">{about}</p>}
      <Status piece={piece} />
    </li>
  );
}

/** The group one is looking at: the last whose beginning has come to the upper part of the screen. */
function useGroupInSight(groups) {
  const [here, set] = useState(null);
  const names = groups.map(([name]) => name).join();
  useEffect(() => {
    const look = () => {
      const all = [...document.querySelectorAll('[data-group]')];
      const isEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const last = isEnd ? all.at(-1) : (all.findLast((el) => el.getBoundingClientRect().top < window.innerHeight / 3) ?? all[0]);
      set(last?.dataset.group ?? null);
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [names]);
  // Where the list goes sideways, the one that is lit stays in sight
  useEffect(() => {
    const lit = document.querySelector('.collection__to[aria-current]');
    const list = lit?.closest('ul');
    if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: lit.offsetLeft - list.clientWidth / 3 });
  }, [here]);
  return here;
}
