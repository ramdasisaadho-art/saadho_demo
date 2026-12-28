import { useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { stroke } from './brush.js';
import { frameOf, useRoom } from './useRoom.js';
import './ink.css';
import './paint.css';

/** Where paint has gathered, smooth and without furrows: [x, y, across, down], the middle of it and how far it goes. A little square, as an oval is not. */
function poolOf([x, y, across, down]) {
  const squarer = (n) => Math.sign(n) * Math.abs(n) ** 0.8;
  const round = Array.from({ length: 48 }, (_, i) => (i / 24) * Math.PI);
  return `M${round.map((angle) => `${(x + across * squarer(Math.cos(angle))).toFixed(1)} ${(y + down * squarer(Math.sin(angle))).toFixed(1)}`).join('L')}Z`;
}

/** What thick paint leaves: where it lies (body), the shadow of that (rim), and the furrows the bristles drew in it. */
function pathsOf(how) {
  const { seed, hair, length } = how;
  // (a piece of a long way goes on for a little under the next)
  const only = how.only && [how.only[0], Math.min(1, how.only[1] + 36 / length)];
  const body = stroke({ ...how, only });
  return {
    body,
    // Where one piece of a long way goes on from another there is no edge, and so no shadow
    rim: only?.[0] > 0 ? stroke({ ...how, only: [only[0] + 26 / length, only[1]] }) : body,
    furrows: stroke({ ...how, seed: seed + 31, from: -0.96, to: 0.96, ink: 0.17, dries: 0.94, hair: hair * 1.6, streak: 130, weight: 0.3, after: 10, ...how.furrow }),
  };
}

/**
 * Thick white paint that fills its box, whatever size that comes to. One sees it by what paint has: a rim with a breath of shadow at the
 * side away from the light, and furrows, each with a lit edge. It is laid like ink (Ink.jsx), in as many movements as the hand made.
 * draw(width, height, end)  those movements, one after another, each lying over the one before: what stroke() takes but its seed (brush.js), and
 *                      way   which way it is uncovered: right, left, down or up
 *                      pools where paint gathers in it, if anywhere: poolOf
 *                      furrow what is otherwise in its furrows: as stroke() takes it
 *                      at    when, ms;  takes: how long that takes, ms
 * seed                 which of many: another in each quotation of a page
 */
export function Paint({ draw, seed = 1, className }) {
  const box = useRef(null);
  const room = useRoom(box);
  const laid = useMemo(
    () => (room?.width && room.height ? draw(room.width, room.height, room.end).map((one) => ({ ...one, ...pathsOf({ ...one, seed: seed + (one.seed ?? 0) + room.nth * 7 }) })) : []),
    [room?.width, room?.height, room?.end, room?.nth], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <span className={cx('paint', className)} ref={box} aria-hidden="true">
      {laid.map(({ way, at, takes, body, rim, furrows, pools = [] }, i) => (
        <span key={i} className="ink" data-way={way} style={{ '--ink-at': `${at}ms`, '--ink-takes': `${takes}ms` }}>
          <svg className="ink__paint" {...frameOf(room)}>
            <path className="paint__far" d={rim} />
            <path className="paint__near" d={rim} />
            <path className="paint__body" d={body} />
            <path className="paint__body" d={pools.map(poolOf).join('')} />
            <path className="paint__furrow" d={furrows} />
            <path className="paint__ridge" d={furrows} />
          </svg>
        </span>
      ))}
    </span>
  );
}
