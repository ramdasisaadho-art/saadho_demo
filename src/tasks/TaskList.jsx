import { link } from '../playground/tools/address.js';
import { addressOf } from './places.js';
import './task-list.css';

/** The tasks of a tab as quiet lines, by their areas. */
export function TaskList({ groups, tab, open, drafts }) {
  return (
    <nav className="task-list" aria-label="The tasks here" data-one={groups.flatMap(([, tasks]) => tasks).length === 1 || undefined}>
      {groups.map(([area, tasks]) => (
        <section key={area} className="task-list__area" data-moves={`area ${area}`}>
          <h2 className="task-list__name t-meta">{area}</h2>
          <ul>
            {tasks.map(({ name, title }) => (
              <li key={name} data-moves={`line ${name}`}>
                <a className="list__one task-list__one t-body-s" {...link(addressOf(tab, name))} aria-current={open?.name === name ? 'page' : undefined}>
                  <span>{title}{drafts[name] && <span className="playground__new t-meta task-list__unsent">Words not sent yet</span>}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
