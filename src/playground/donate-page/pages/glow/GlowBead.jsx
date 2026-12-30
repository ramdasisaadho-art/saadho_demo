import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import { STEP, placeOf, toAmount, toPlace } from './beadScale.js';
import './glow-bead.css';

/** So fine is the line under the finger; the amounts themselves are in steps of ₹100 */
const FINE = 1000;

/**
 * The amount as a bead of light on a line: it is drawn, and rests at the amounts there are, which stand under the line and can be pressed. By
 * keyboard the arrows go ₹100 on or back, Page Up and Page Down from one of the amounts to the next, Home and End to the ends.
 */
export function GlowBead({ label, amount, amounts, onAmount }) {
  const place = toPlace(amount ?? amounts[0], amounts);
  const last = amounts.at(-1);

  function onKeyDown(e) {
    const now = amount ?? amounts[0];
    const to = {
      ArrowRight: Math.floor(now / STEP) * STEP + STEP,
      ArrowUp: Math.floor(now / STEP) * STEP + STEP,
      ArrowLeft: Math.ceil(now / STEP) * STEP - STEP,
      ArrowDown: Math.ceil(now / STEP) * STEP - STEP,
      PageUp: amounts.find((one) => one > now) ?? last,
      PageDown: amounts.findLast((one) => one < now) ?? amounts[0],
      Home: amounts[0],
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onAmount(Math.min(last, Math.max(amounts[0], to)));
  }

  return (
    <div className="glow-bead" style={{ '--place': place.toFixed(4) }}>
      <div className="glow-bead__way">
        <span className="glow-bead__line" />
        <span className="glow-bead__line glow-bead__line--gone" />
        <span className="glow-bead__bead" />
        <input
          className="glow-bead__draw"
          type="range"
          min={0}
          max={FINE}
          value={Math.round(place * FINE)}
          aria-label={label}
          aria-valuetext={rupees(amount ?? amounts[0])}
          onChange={(e) => onAmount(toAmount(Number(e.target.value) / FINE, amounts))}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="glow-bead__amounts" role="group" aria-label={label}>
        {amounts.map((one, i) => (
          <button
            key={one}
            type="button"
            className={cx('glow-bead__amount t-body-s', one === amount && 'is-chosen')}
            style={{ '--at': placeOf(i, amounts).toFixed(4) }}
            aria-pressed={one === amount}
            onClick={() => onAmount(one)}
          >
            {rupees(one)}
          </button>
        ))}
      </div>
    </div>
  );
}
