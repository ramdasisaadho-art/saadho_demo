import { Photo } from '#components/Photo.jsx';
import { island } from '#lib/island.jsx';
import { Call } from '#sections/parts/Call.jsx';
import { Lines } from '#sections/parts/Lines.jsx';
import './closing-among.css';

/**
 * A page's last words among a few of its photographs, small; each goes by at a pace of its own as one scrolls. Decorative: they were seen before.
 * text, note, cta: as ClosingCall;  photos: up to six, round the words in the order of closing-among.css
 */
export function ClosingAmong({ text, note, cta, photos = [] }) {
  return (
    <section className="closing-among" aria-labelledby="closing-among-title">
      <div className="container closing-among__inner">
        {photos.map((photo, i) => (
          <div key={photo.name} className={`closing-among__photo closing-among__photo--${i + 1}`}>
            <Photo photo={{ ...photo, alt: '' }} sizes="(min-width: 701px) 250px, 50vw" />
          </div>
        ))}
        <div className="closing-among__words">
          <h2 className="t-display" id="closing-among-title">{text}</h2>
          {note && <p className="closing-among__line t-highlight"><Lines value={note} /></p>}
          {cta && <Call cta={cta} />}
        </div>
      </div>
    </section>
  );
}

export default island(ClosingAmong);
