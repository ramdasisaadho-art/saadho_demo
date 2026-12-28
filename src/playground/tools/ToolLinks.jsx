import { cx } from '#lib/cx.js';
import { toolWays } from '#studies/toolWays.js';
import './tool-links.css';

/** In the head of the playground, the board and the tasks: the three of them as one row, with the one one is in marked. `is`: its key (toolWays.js). */
export function ToolLinks({ is, className }) {
  return (
    <nav className={cx('tool-links', className)} aria-label="Tools">
      <ul className="tool-links__row t-meta">
        {toolWays().map(({ key, name, href }) => (
          <li key={key}>
            <a className="tool-links__one" href={href} aria-current={key === is ? 'page' : undefined}>{name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
