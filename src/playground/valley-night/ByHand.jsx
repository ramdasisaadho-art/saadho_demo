import { useEffect, useRef, useState } from 'react';
import { lightAt, wayOf } from '#components/talks/read/valley/hours.js';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import '#components/talks/read/sheet/skies.css';
import './by-hand.css';

/** The evening led by a hand, to look at each of its hours. Asked for another hour it goes there by itself, until a hand takes it. */
export function ByHand({ at: asked }) {
  const [at, setAt] = useState(asked);
  const slider = useRef(null);
  const leave = useRef(null);
  const last = useRef(asked);
  const set = (hour) => {
    last.current = hour;
    setAt(hour);
  };

  useEffect(() => {
    if (last.current === asked) return undefined;
    const way = wayOf({ from: last.current, to: asked });
    // It moves nothing: it is the clock, and one the playground can slow down
    const clock = slider.current.animate([], { duration: way.lasts, fill: 'both' });
    let frame = requestAnimationFrame(function step() {
      set(way.at(clock.currentTime));
      if (clock.currentTime < way.lasts) frame = requestAnimationFrame(step);
    });
    leave.current = () => {
      cancelAnimationFrame(frame);
      clock.cancel();
    };
    return leave.current;
  }, [asked]);

  return (
    <div className="by-hand" data-sky={lightAt(at)}>
      <ValleyNight at={at} isWhole isSoon />
      <label className="by-hand__way t-meta">
        Day
        <input
          ref={slider}
          type="range"
          min="0"
          max="1"
          step="0.002"
          value={at}
          aria-label="The hour, from day to night"
          onChange={(e) => {
            leave.current?.();
            set(Number(e.target.value));
          }}
        />
        Night
      </label>
    </div>
  );
}
