import { boardAt, chooses } from '../address.js';
import { COLUMNS } from '../cards.js';
import { Tile } from './Tile.jsx';

/** So many of what is over are shown with all pages together. */
const NEWEST = 5;
const NOTHING = { you: 'Nothing waits for you.', making: 'Nothing is being made.', done: 'Nothing is done yet.', aside: 'Nothing is set aside.' };

/** The cards that stand alike, the newest first. */
export function Column({ column, cards, place, isOpen }) {
  const { page, whole } = place;
  const isShort = !page && whole !== column && (column === 'done' || column === 'aside') && cards.length > NEWEST;
  return (
    <section className="column" data-open={isOpen || undefined} aria-label={COLUMNS[column]}>
      <h2 className="column__name t-highlight">{COLUMNS[column]}</h2>
      {!cards.length && <p className="column__none t-meta">{NOTHING[column]}</p>}
      {(isShort ? cards.slice(0, NEWEST) : cards).map((card) => <Tile key={card.key} card={card} />)}
      {isShort && <a className="playground__link t-meta" {...chooses(boardAt({ column, whole: column }))}>All the others</a>}
    </section>
  );
}
