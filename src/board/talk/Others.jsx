import { cardAt, chooses } from '../address.js';
import { COLUMNS, columnOfTask } from '../cards.js';

/** One that was begun here and taken back again has nothing to say. */
const saysSomething = ({ wrong, words = [], pictures = [], links = [], feedback = [], state, isArchived }) =>
  wrong || !isArchived || state === 'review' || words.length + pictures.length + links.length + feedback.length > 0;

/** The card's other tasks, each with where it stands: a press brings one here in the place of the one that is. */
export function Others({ tasks, card }) {
  const all = tasks.filter(saysSomething);
  return all.length > 0 && (
    <nav className="talk__others" aria-label="Its other tasks">
      <h3 className="talk__small t-meta">Also about this</h3>
      <ul>
        {all.map((task) => (
          <li key={task.name} className="talk__other">
            <a className="playground__link t-body-s" {...chooses(cardAt(card.key, { task: task.name }))}>{task.title}</a>
            <span className="talk__small t-meta">{COLUMNS[columnOfTask(task, card)]}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
