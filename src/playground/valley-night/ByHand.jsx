import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { isDark } from './hours.js';
import { ValleyNight } from './ValleyNight.jsx';
import './by-hand.css';

/** The evening led by a hand, to look at each of its hours. */
export function ByHand({ at: asked }) {
  const [{ at, was }, set] = useState({ at: asked, was: asked });
  if (was !== asked) set({ at: asked, was: asked });
  return (
    <div className={cx('by-hand', isDark(at) && 'is-night')}>
      <ValleyNight at={at} isSoon />
      <label className="by-hand__way t-meta">
        Day
        <input type="range" min="0" max="1" step="0.002" value={at} aria-label="The hour, from day to night" onChange={(e) => set({ at: Number(e.target.value), was: asked })} />
        Night
      </label>
    </div>
  );
}
