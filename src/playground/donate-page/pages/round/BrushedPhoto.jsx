import { cx } from '#lib/cx.js';
import { Photo } from '#components/Photo.jsx';
import './brushed-photo.css';

/** How wide a photograph is, by its height: the shape its edges are made in (edges/make.mjs). */
const SHAPE = 1.3;
const percent = (n) => `${(n * 100).toFixed(2)}%`;

/** A photograph with the edges a broad brush leaves. picture: { photo, cut, edge } (pictures.js);  eager: it is there with the page */
export function BrushedPhoto({ picture: { photo, cut, edge }, eager, className }) {
  const [across, down, breadth] = cut;
  const tall = (photo.height / photo.width / breadth) * SHAPE;
  return (
    <span className={cx('brushed-photo', className)} style={{ '--edge': `url("${edge}")` }}>
      <Photo
        photo={photo}
        eager={eager}
        fetchPriority={eager ? 'high' : undefined}
        className="brushed-photo__img"
        style={{ width: percent(1 / breadth), left: percent(0.5 - across / breadth), top: percent(0.5 - down * tall) }}
      />
    </span>
  );
}
