import { useLayoutEffect, useRef } from 'react';
import { boardAt, chooses } from '../address.js';
import { COLUMNS } from '../cards.js';
import { Tile } from './Tile.jsx';
import './column.css';

/** So many of what is over are shown with all pages together. */
const NEWEST = 5;
const NOTHING = { you: 'Nothing waits for you.', making: 'Nothing is being made.', done: 'Nothing is done yet.', aside: 'Nothing is set aside.' };
/** What is over grows for ever. */
const GROWS = ['done', 'aside'];

/** What stands alike (cards.js, tilesOf), the newest first. seen: whether it is seen in a narrow window, 'open' or 'beside' (Board.jsx) */
export function Column({ column, tiles, place: { page, whole }, seen }) {
  const list = useRef(null);
  const isLong = !page && GROWS.includes(column) && tiles.length > NEWEST;
  const isWhole = whole === column;
  const wasWhole = useRef(isWhole);
  useLayoutEffect(() => {
    // The keyboard goes on with what has come
    if (isWhole && !wasWhole.current) list.current.querySelectorAll('.tile')[NEWEST]?.focus({ preventScroll: true });
    wasWhole.current = isWhole;
  }, [isWhole]);
  return (
    <section className="column" data-first={column === 'you' || undefined} data-seen={seen} aria-label={COLUMNS[column]} ref={list}>
      <h2 className="column__name t-highlight">{COLUMNS[column]}{tiles.length > 0 && <span className="column__many t-meta">{tiles.length}</span>}</h2>
      {!tiles.length && <p className="column__none t-meta">{NOTHING[column]}</p>}
      {(isLong && !isWhole ? tiles.slice(0, NEWEST) : tiles).map(({ key, card, task }) => <Tile key={key} card={card} task={task} />)}
      {isLong && <a className="column__more playground__link t-meta" {...chooses(boardAt({ page, column, whole: isWhole ? null : column }))}>{isWhole ? 'Only the newest' : `Show all ${tiles.length}`}</a>}
    </section>
  );
}
