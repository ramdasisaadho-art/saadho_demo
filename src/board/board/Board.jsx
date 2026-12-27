import { boardAt, chooses } from '../address.js';
import { COLUMNS, isOn, newestFirst } from '../cards.js';
import { Column } from './Column.jsx';
import { Top } from './Top.jsx';
import './board.css';

/** What waits, what is being made, what is done and what was set aside, of one page of the site or of all. */
export function Board({ cards, place }) {
  const { page, column = null } = place;
  const here = cards.filter((card) => isOn(card, page)).sort(newestFirst);
  const open = column ?? Object.keys(COLUMNS)[0];
  return (
    <>
      <Top is="board" page={page} />
      <nav className="columns__names" aria-label="Columns">
        {Object.entries(COLUMNS).map(([key, name]) => <a key={key} className="columns__to t-body-s" {...chooses(boardAt({ page, column: key }))} aria-current={key === open || undefined}>{name}</a>)}
      </nav>
      <div className="columns">
        {Object.keys(COLUMNS).map((key) => <Column key={key} column={key} cards={here.filter((card) => card.column === key)} place={place} isOpen={key === open} />)}
      </div>
    </>
  );
}
