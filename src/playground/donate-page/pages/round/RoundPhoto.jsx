import { cx } from '#lib/cx.js';
import { Photo } from '#components/Photo.jsx';
import './round-photo.css';

const percent = (n) => `${(n * 100).toFixed(2)}%`;

/** A photograph seen through a round. picture: { photo, cut } (pictures.js);  eager: it is there with the page;  sizes: how wide the round is drawn */
export function RoundPhoto({ picture: { photo, cut }, eager, className }) {
  const [across, down, breadth] = cut;
  const tall = photo.height / photo.width / breadth;
  return (
    <span className={cx('round-photo', className)}>
      <Photo
        photo={photo}
        eager={eager}
        fetchPriority={eager ? 'high' : undefined}
        className="round-photo__img"
        style={{ width: percent(1 / breadth), left: percent(0.5 - across / breadth), top: percent(0.5 - down * tall) }}
      />
    </span>
  );
}
