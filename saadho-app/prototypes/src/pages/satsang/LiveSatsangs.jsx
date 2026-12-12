import { BloomPhoto } from '../../components/BloomPhoto.jsx';
import { live } from './content.js';
import './live.css';

/**
 * "Live Satsangs": Gurudev in the garden, framed like a temple door, his colour blooming
 * as you arrive; beside him the live Satsang's promise and his three wishes.
 */
export function LiveSatsangs() {
  return (
    <section className="section live" aria-labelledby="live-title">
      <div className="container live__grid">
        {live.photo && (
          <div className="live__media">
            <BloomPhoto photo={live.photo} inView className="live__photo" />
          </div>
        )}

        <div className="live__copy">
          <h2 id="live-title" className="title reveal">
            {live.title}
          </h2>
          <p className="t-statement t-statement--m live__statement reveal">{live.statement}</p>

          <p className="t-body live__wish-intro reveal">{live.wishIntro}</p>
          <ol className="live__wishes">
            {live.wishes.map((w, i) => (
              <li key={w} className="t-statement t-statement--m reveal" style={{ '--delay': `${i * 120}ms` }}>
                {w}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
