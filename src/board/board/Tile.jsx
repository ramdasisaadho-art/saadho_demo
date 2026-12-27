import { cx } from '#lib/cx.js';
import { PAGES } from '../../playground/tools/places.js';
import { LOOKS_GOOD } from '../../tasks/changes.js';
import { pictureAt } from '../../tasks/Pictures.jsx';
import { opens } from '../address.js';
import { COLUMNS, versionAbout } from '../cards.js';
import { Still } from '../Still.jsx';
import './tile.css';

/** Found good, and somebody has yet to put it on the site. */
const goesOn = ({ state, feedback = [] }, { versions }) => state === 'progress' && versions.length > 0 && feedback.at(-1)?.words === LOOKS_GOOD;

/** What stands small under a task's title: what it is about, or, of one about nothing in particular, where it belongs. */
const placeOf = ({ area }, { parts, name }) => (parts.length ? name : area);

/** What it is seen by: the version a task is about, else the task's own picture, else the component as it is first seen. */
function pictureOf(card, task) {
  const own = task && versionAbout(task, card);
  const shot = !own && (task ? [task] : card.tasks).flatMap(({ pictures = [] }) => pictures).find((one) => !one.isMissing);
  const version = own ?? card.versions[0];
  return shot && (task || !version) ? <img className="tile__shot" src={pictureAt(shot)} alt="" loading="lazy" decoding="async" /> : version && <Still className="tile__still" piece={version.piece} version={version.version} />;
}

/**
 * What opens a card, small. In a column the picture stands after the words, so that these begin at one line in all of them.
 * task: the open task it stands for, whose title comes first; without one it is the card itself, and what that is
 * isLarge: as in the gallery: the picture over the words, and how it stands under them
 */
export function Tile({ card, task = null, isLarge = false }) {
  const { name, about, column, tasks } = card;
  const isWrong = (task ? [task] : tasks).some((one) => one.wrong || one.oddPart);
  const line = task ? placeOf(task, card) : about || (PAGES[card.page]?.name ?? tasks[0]?.area);
  const picture = pictureOf(card, task);
  return (
    <a className="tile" data-large={isLarge || undefined} {...opens(card, task)}>
      <span className="tile__words">
        <span className="tile__name t-body-s">{task ? task.title : name}</span>
        {isWrong ? <span className="tile__line tile__line--wrong t-meta">There is a mistake in its file.</span> : line && <span className="tile__line t-meta">{line}</span>}
        {task && goesOn(task, card) && <span className="tile__next t-meta">You said it looks good. It goes on the site next.</span>}
        {!task && !isLarge && column === 'making' && <span className="tile__next t-meta">Tried, and not on the site yet.</span>}
        {isLarge && <span className={cx('tile__says', column === 'you' && 'tile__says--you', 't-meta')}>{COLUMNS[column]}</span>}
      </span>
      {picture && <span className="tile__picture">{picture}</span>}
    </a>
  );
}
