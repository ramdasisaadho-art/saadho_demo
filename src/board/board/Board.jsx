import { boardAt, chooses } from '../address.js';
import { COLUMNS, isOn, newestFirst, tilesOf } from '../cards.js';
import { Column } from './Column.jsx';
import { Top } from './Top.jsx';
import './board.css';

const ALL = Object.keys(COLUMNS);
/** Beside each other where there is room for two: what is going on, and what is over. */
const PAIRS = [ALL.slice(0, 2), ALL.slice(2)];

/** What waits, what is being made, what is done and what was set aside, of one page of the site or of all. */
export function Board({ cards, place }) {
  const { page, column } = place;
  const here = tilesOf(cards.filter((card) => isOn(card, page))).sort(newestFirst);
  // Where nothing waits and nothing is being made, what there is comes first
  const open = column ?? ALL.find((key) => here.some((tile) => tile.column === key)) ?? ALL[0];
  const pair = PAIRS.find((two) => two.includes(open));
  /** What is seen of it in a narrow window (board.css): the one that is open, or the one beside it */
  const seen = (key) => (key === open ? 'open' : pair.includes(key) ? 'beside' : undefined);
  return (
    <>
      <Top is="board" place={place} />
      <div className="columns">
        <nav className="columns__names" aria-label="Columns">
          {ALL.map((key) => <a key={key} className="columns__to t-meta" data-seen={seen(key)} aria-current={key === open || undefined} {...chooses(boardAt({ page, column: key }))}>{COLUMNS[key]}</a>)}
        </nav>
        {ALL.map((key) => <Column key={key} column={key} tiles={here.filter((tile) => tile.column === key)} place={place} seen={seen(key)} />)}
      </div>
    </>
  );
}
