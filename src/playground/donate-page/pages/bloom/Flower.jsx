import { cx } from '#lib/cx.js';
import { MARIGOLDS } from './pictures.js';
import './flower.css';

/** What a marigold is painted in: the green that holds it, and its rings of petals, from the outermost to its heart (paint/marigold.mjs). */
const RINGS = 8;

/**
 * A painted marigold. Shut, its rings are drawn in under each other; it opens ring by ring, the outermost first.
 * How far it is open is --open (0 to 1), its parent's to set, and so is its width. It is decoration: nobody is told of it.
 *
 * hue: 'gold' | 'saffron';  turn: how it lies, in degrees
 */
export function Flower({ hue, turn = 0, className }) {
  return (
    <span className={cx('bloom-flower', className)} style={{ '--rings': `url("${MARIGOLDS[hue]}")`, '--turn': `${turn}deg` }} aria-hidden="true">
      <span className="bloom-flower__shade" />
      <span className="bloom-flower__turned">
        {Array.from({ length: RINGS }, (_, k) => <span key={k} className="bloom-flower__ring" style={{ '--k': k }} />)}
      </span>
    </span>
  );
}
