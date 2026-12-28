import { link } from '../../playground/tools/address.js';
import { BACK } from '../../playground/tools/back.js';
import { PAGES } from '../../playground/tools/places.js';
import { ToolLinks } from '../../playground/tools/ToolLinks.jsx';
import { boardAt, componentsAt } from '../address.js';
import './top.css';

/** Over the board and the gallery alike: which of the two it is, and the pages of the site as one row of words. */
export function Top({ is, place: { page, column } }) {
  // Where one column is seen at a time, it is the same one on the next page
  const at = is === 'components' ? componentsAt : (asked) => boardAt({ ...asked, column });
  const words = (href, name, isOpen) => <li key={name}><a className="top__one" {...link(href)} aria-current={isOpen ? 'page' : undefined}>{name}</a></li>;
  return (
    <header className="top">
      <div className="top__row top__row--tools">
        <ToolLinks is="board" />
        <a className="top__back t-meta" href={BACK}><span className="chevron chevron--back" aria-hidden="true" /> Back to the site</a>
      </div>
      <div className="top__row">
        <h1 className="visually-hidden" tabIndex={-1}>{is === 'components' ? 'Components' : 'Board'}</h1>
        <nav aria-label="How it is looked at">
          <ul className="top__ways t-heading">
            {words(boardAt({ page }), 'Board', is === 'board')}
            {words(componentsAt({ page }), 'Components', is === 'components')}
          </ul>
        </nav>
      </div>
      <nav aria-label="Pages">
        <ul className="top__pages t-body-s">
          {words(at({}), 'All', !page)}
          {Object.entries(PAGES).map(([key, { name }]) => words(at({ page: key }), name, page === key))}
        </ul>
      </nav>
    </header>
  );
}
