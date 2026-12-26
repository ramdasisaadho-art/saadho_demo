import './asIf.js';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { cx } from '#lib/cx.js';
import { BACK } from './back.js';
import { Choices } from './Choices.jsx';
import { PIECE_NAMES, STATUSES, UNSORTED, grouped, toldOf } from './pieces.js';
import { seenPieces } from './seen.js';
import { Small } from './Small.jsx';
import './collection.css';

const EVERY = 'all';
const NEW = 'new';
const matches = (piece, words) => {
  const said = [piece.name, piece.title, piece.about, piece.group, piece.status, ...piece.places.map((p) => p.version)].join(' ').toLowerCase();
  return words.toLowerCase().split(/\s+/).every((word) => said.includes(word));
};

/**
 * Every component there is, by what it is for, the newest first, each living in a small frame, with its name,
 * what it is and whether it is on the site. A press leads to its own page.
 * came: when each came, by its name (CollectionPage.astro)
 */
export default function Collection({ came }) {
  const [words, setWords] = useState('');
  const [only, setOnly] = useState(EVERY);
  const sought = useDeferredValue(words.trim());
  const pieces = useMemo(() => {
    const seen = seenPieces();
    const when = (name) => came[name] ?? '9';
    return PIECE_NAMES.map((name) => ({ ...toldOf(name), isNew: !seen.includes(name) })).sort((a, b) => when(b.name).localeCompare(when(a.name)));
  }, [came]);
  const shown = pieces.filter((piece) => (only === EVERY || (only === NEW ? piece.isNew : piece.status === only)) && matches(piece, sought));
  const groups = grouped(shown);

  // Come back from a piece, one is where it stands
  useEffect(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'center', behavior: 'instant' }), []);

  return (
    <main id="main" className="tool tool-page collection">
      <header className="collection__head">
        <a className="tool__press tool__quiet t-meta" href={BACK}>
          <span className="tool__chevron tool__chevron--back" aria-hidden="true" /> The site
        </a>
        <h1 className="tool__title">Playground</h1>
        <input
          type="search"
          className="collection__search t-meta"
          placeholder="Find a piece"
          aria-label="Find a piece"
          value={words}
          onChange={(e) => setWords(e.target.value)}
        />
        <Choices label="Show" isLabelled={false} options={[EVERY, ...(pieces.some((piece) => piece.isNew) ? [NEW] : []), ...STATUSES.map((status) => [status, status.toLowerCase()])]} value={only} onChoose={setOnly} />
      </header>
      {groups.map(([name, own]) => (
        <section key={name} className="collection__group" aria-label={name}>
          <h2 className="collection__title t-meta">{name}</h2>
          {name === UNSORTED && <p className="collection__unsorted t-meta tool__quiet">Say what each is for in its piece.jsx: <code>group: 'Cards'</code>, or a word of its own.</p>}
          <ul className="collection__all">
            {own.map((piece) => <One key={piece.name} piece={piece} />)}
          </ul>
        </section>
      ))}
      {!groups.length && <p className="collection__none t-meta tool__quiet" role="status">No piece is called that.</p>}
    </main>
  );
}

/** One of them. While the pointer or the keyboard is on it, it moves as it does on a page. */
function One({ piece }) {
  const { name, title, about, status, isNew } = piece;
  const [isNear, near] = useState(false);
  return (
    <li className="collection__one" id={name} onPointerEnter={() => near(true)} onPointerLeave={() => near(false)} onFocus={() => near(true)} onBlur={() => near(false)}>
      <Small name={name} isPlaying={isNear} />
      <div className="collection__told">
        <h3 className="t-meta">
          <a className="collection__name" href={`/playground/${name}`}>{title}</a>
          {isNew && <span className="collection__new">new</span>}
        </h3>
        <p className={cx('status', 't-meta', 'tool__quiet')} data-status={status}>{status}</p>
        {about && <p className="collection__about t-meta tool__quiet">{about}</p>}
      </div>
    </li>
  );
}
