import { Photo } from '../../components/Photo.jsx';
import { PHOTOS } from '../../assets.js';
import { live } from './content.js';

export function LiveSatsangs() {
  return (
    <section className="section live" aria-labelledby="live-title">
      <div className="container live__grid">
        <div className="live__media reveal">
          <Photo photo={PHOTOS.liveSatsang} className="live__photo" />
        </div>

        <div className="live__copy">
          <h2 id="live-title" className="title reveal">
            {live.title}
          </h2>
          <p className="t-statement t-statement--m live__statement reveal">{live.statement}</p>

          <p className="t-body live__wish-intro reveal">{live.wishIntro}</p>
          <ol className="live__wishes">
            {live.wishes.map((w, i) => (
              <li key={w} className="t-statement t-statement--s reveal" style={{ '--delay': `${i * 120}ms` }}>
                {w}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
