import { cx } from '#lib/cx.js';
import { addDrawings, Ornament } from '#components/icons/Ornament.jsx';
import './gallery-bead.css';

addDrawings({
  'brush-ring': `<svg viewBox="0 0 32 32" width="10" height="10">
    <path d="M16 2C-2 2 -2 30 16 30C35 30 35 3 17 3L22 6ZM15 8C26 6 27 24 16 24C6 25 5 9 15 8Z"/>
    <path class="o-gold" d="M3 19Q6 28 17 28Q5 32 3 19Z"/>
  </svg>`,
  'brush-dash': `<svg viewBox="0 0 36 16" width="18" height="8">
    <path d="M9 1Q16 0 30 1L27 2C39 0 38 15 28 15L9 16L13 15C-3 17 -3 1 9 1Z"/>
    <path class="o-gold" opacity=".7" d="M2 7Q2 1 16 2L10 3Q5 3 2 7ZM21 14Q32 14 34 9Q33 15 21 14Z"/>
  </svg>`,
});

/** One short stroke for every visible card. Even neighbouring strokes stay separate. */
export function GalleryBead({ active }) {
  return (
    <span className={cx('gallery-bead', active && 'is-active')} aria-hidden="true">
      <Ornament className="gallery-bead__ring" name="brush-ring" />
      <Ornament className="gallery-bead__dash" name="brush-dash" />
    </span>
  );
}
