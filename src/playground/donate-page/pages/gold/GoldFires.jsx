import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { photo } from './photos.js';
import './gold-fires.css';

/** One photograph for each fire, in the order of the words: Ishta, Guru, sadhana, sangha, seva. */
const PHOTOS = [
  photo('glimpse-garlanded', '58% 60%'),
  photo('glimpse-bliss', '44% 30%'),
  photo('inner-preparation', '40% 22%'),
  photo('glimpse-seekers', '50% 24%'),
  photo('seva-cloth', '30% 40%'),
];

/** The five fires, in one window. As one comes to them they are lit, one from another, and burn together. Once. */
export function GoldFires({ words }) {
  const all = useRef(null);
  const isLit = useInView(all, 0.2);
  return (
    <section className="dana-gold-fires" aria-labelledby="dana-gold-fires" data-nav="dark">
      <div ref={all} className={cx('dana-gold-fires__all container', isLit && 'is-lit')}>
        <header className="dana-gold-fires__head">
          <h2 className="t-title" id="dana-gold-fires">{words.heading}</h2>
          <p className="dana-gold-fires__text t-body">{words.text}</p>
        </header>
        {words.five.map(({ name }, i) => (
          <figure key={name} className="dana-gold-fire" style={{ '--dana-gold-i': i }}>
            <Photo photo={PHOTOS[i]} />
            <figcaption className="t-heading">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
