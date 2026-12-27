import { ON_SITE } from '../../playground/tools/piece.js';
import { cardAt, chooses } from '../address.js';
import { Still } from '../Still.jsx';

/** Everything that was made for this part of the site, small, with what is different in each. A press brings one onto the screens. */
export function Versions({ card, open }) {
  return (
    <section className="versions" aria-label="Versions">
      {card.versions.map(({ id, piece, version, name, note, standing: { status } }) => (
        <a key={id} className="versions__one" {...chooses(cardAt(card.key, id))} aria-current={id === open.id || undefined}>
          <Still piece={piece} version={version} />
          <span className="versions__name t-body-s">{name}</span>
          {status && <span className="versions__status t-meta" data-site={status === ON_SITE || undefined}>{status}</span>}
          {note && <span className="versions__note t-meta">{note}</span>}
        </a>
      ))}
    </section>
  );
}
