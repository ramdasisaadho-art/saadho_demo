import { cx } from '#lib/cx.js';
import { photo } from './photos.js';
import './gold-stage.css';

const HAND = photo('glimpse-offering');

/**
 * What lies on the form's paper: the hand with its gold, beside the fields; and at the thanks the same photograph's foot, over the whole sheet, which
 * comes up by its light. Only for the eye; nothing in it moves.
 */
export function GoldStage({ isDone }) {
  return (
    <div className={cx('dana-gold-stage', isDone && 'is-done')} aria-hidden="true">
      <span className="dana-gold-stage__hand" data-stay>
        <img src={HAND.src} alt="" />
      </span>
      <span className="dana-gold-stage__light" data-stay>
        <img src={HAND.src} alt="" />
      </span>
    </div>
  );
}
