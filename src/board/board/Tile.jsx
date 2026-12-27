import { pictureAt } from '../../tasks/Pictures.jsx';
import { opens } from '../address.js';
import { COLUMNS } from '../cards.js';
import { Still } from '../Still.jsx';
import './tile.css';

/** What it is about just now, or was at last, is nearer than what the thing is in general. */
const lineOf = ({ tasks: [first], versions, about }) => (first && versions.length && !first.isArchived ? first.title : about);

/**
 * A card, small: its name, one line, and its picture where it has one. In a column the picture stands after the words, so that these
 * begin at one line in all of them.
 * isLarge: as in the gallery: the picture over the words, what the thing is, and how it stands
 */
export function Tile({ card, isLarge = false }) {
  const { name, column, versions: [version], tasks } = card;
  const picture = tasks.flatMap(({ pictures = [] }) => pictures).find((one) => !one.isMissing);
  const isWrong = tasks.some((task) => task.wrong || task.oddPart);
  const line = isLarge ? card.about : lineOf(card);
  return (
    <a className="tile" data-large={isLarge || undefined} {...opens(card)}>
      <span className="tile__words">
        <span className="tile__name t-body-s">{name}</span>
        {isWrong ? <span className="tile__wrong t-meta">There is a mistake in its file.</span> : line && <span className="tile__line t-meta">{line}</span>}
        {isLarge && <span className="tile__says t-meta" data-first={column === 'you' || undefined}>{COLUMNS[column]}</span>}
      </span>
      {(version || picture) && (
        <span className="tile__picture">
          {version ? <Still className="tile__still" piece={version.piece} version={version.version} /> : <img className="tile__shot" src={pictureAt(picture)} alt="" loading="lazy" decoding="async" />}
        </span>
      )}
    </a>
  );
}
