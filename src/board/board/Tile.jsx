import { pictureAt } from '../../tasks/Pictures.jsx';
import { opens } from '../address.js';
import { Still } from '../Still.jsx';
import './tile.css';

/** What an open task says of a card is nearer than what the thing is in general. */
const lineOf = ({ tasks: [first], versions, about }) => (first && versions.length && !first.isArchived && first.state !== 'done' ? first.title : about);

/** A card, small: its picture, its name and one line. says: a word more, its state in the gallery */
export function Tile({ card, says }) {
  const { name, versions: [version], tasks } = card;
  const picture = tasks.flatMap(({ pictures = [] }) => pictures).find((one) => !one.isMissing);
  const wrong = tasks.find((task) => task.wrong || task.oddPart);
  const line = lineOf(card);
  return (
    <a className="tile" {...opens(card)}>
      {version ? <Still piece={version.piece} version={version.version} /> : picture && <img className="tile__picture" src={pictureAt(picture)} alt="" decoding="async" />}
      <span className="tile__name t-body-s">{name}</span>
      {line && <span className="tile__line t-meta">{line}</span>}
      {wrong && <span className="tile__wrong t-meta">There is a mistake in its file.</span>}
      {says && <span className="tile__line t-meta">{says}</span>}
    </a>
  );
}
