import { Photo } from '#components/Photo.jsx';
import { photo } from './photos.js';
import './gold-streams.css';

/** The photographs, by group, in the order of the words. */
const PHOTOS = [
  [photo('garden-satsang', '52% 40%'), photo('nav-teachings', '44% 50%'), photo('seva-tree', '56% 45%')],
  [photo('ashram-hall', '64% 50%'), photo('seva-meal-row', '60% 50%')],
];

/**
 * Where an offering flows: two streams. The window stays for two screens, and its halves go opposite ways, Gurudev's teachings up, the ashram down,
 * coming to rest at each pair. On a phone, with reduced motion, and where the browser can't, they are photographs one after another.
 */
export function GoldStreams({ words }) {
  return (
    <section className="dana-gold-streams" aria-labelledby="dana-gold-streams">
      <div className="dana-gold-streams__window">
        <header className="dana-gold-stream dana-gold-stream--down dana-gold-streams__head" style={{ '--dana-gold-at': 0 }}>
          <p className="dana-gold-streams__eyebrow t-label">{words.eyebrow}</p>
          <h2 className="dana-gold-streams__title t-title" id="dana-gold-streams">{words.heading}</h2>
          <p className="dana-gold-streams__intro t-lede">{words.intro}</p>
        </header>
        {words.groups.map((group, g) =>
          group.items.map((item, i) => (
            <article key={item.title} className={`dana-gold-stream dana-gold-stream--${g ? 'down' : 'up'}`} style={{ '--dana-gold-at': i + g }} data-nav="picture">
              <Photo photo={PHOTOS[g][i]} />
              <div className="dana-gold-stream__words">
                <p className="dana-gold-stream__group t-label">{group.title}</p>
                <h3 className="t-heading-l">{item.title}</h3>
                <p className="dana-gold-stream__text t-body">{item.text}</p>
              </div>
            </article>
          )),
        )}
      </div>
    </section>
  );
}
