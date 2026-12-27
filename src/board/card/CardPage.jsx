import { link } from '../../playground/tools/address.js';
import { Screens } from './Screens.jsx';
import { Versions } from './Versions.jsx';
import './card-page.css';

/**
 * A card, open: the component on its screens, its versions, and what is said about it (children, talk/Talk.jsx). A task alone has only that.
 * version: the one of its versions on show, or null;  back: the list one came from, { is, address }
 */
export function CardPage({ card, version, back, children }) {
  const { name, about } = card;
  return (
    <article className="card-page" data-alone={version ? undefined : ''}>
      <header>
        <a className="card-page__back t-body-s" {...link(back.address)}><span className="chevron chevron--back" aria-hidden="true" /> {back.is === 'components' ? 'Components' : 'Board'}</a>
        <h1 className="t-title-s" tabIndex={-1}>{name}</h1>
        {about && <p className="card-page__about t-body-s">{about}</p>}
      </header>
      {version && <Screens version={version} />}
      {version && <Versions card={card} open={version} />}
      <div className="card-page__talk">{children}</div>
    </article>
  );
}
