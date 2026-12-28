import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { stroke } from './brush.js';
import './ink.css';

/** Hairs stand out of the box by so much, px: the picture is larger all round, but never wider than the window. */
const OUT = 24;

/**
 * What a brush leaves in a room of so many px, a path each: the stroke itself (body); where it is wettest (wet); where it lies thinner and
 * something shows through (thin); and the gold where it went twice. how: what stroke() takes; gold: as Ink has it
 */
function paint(how, gold) {
  const { seed, line, length, breadth, ink = 1, dries = 0.6, hair, ragged = 5 } = how;
  const inside = { ...how, from: -0.9, to: 0.9, after: 2 + ragged * 0.7 };
  const [across, along] = gold || [[0, 0], [0, 0]];
  const there = (s) => along[0] + s * (along[1] - along[0]);
  return {
    body: stroke(how),
    wet: stroke({ ...inside, seed: seed + 11, ink: ink * 0.62, dries: dries * 0.7 }),
    thin: stroke({ ...inside, seed: seed + 31, ink: 0.03, dries: 0.5, hair: hair * 1.7, streak: 210, weight: 0.34 }),
    gold: gold && stroke({
      line: (s) => line(there(s)), breadth: (s) => breadth(there(s)), length: length * (along[1] - along[0]), seed: seed + 23,
      from: across[0], to: across[1], ink: 0.66, dries: 0.25, hair: Math.max(1.5, hair * 0.7), nose: 0, ragged: 34, streak: 130, weight: 0.6,
    }),
  };
}

/**
 * One stroke of ink that fills its box, whatever size that comes to: the box is measured, and the stroke is painted for it (brush.js).
 * Its colour is that of the text round it. In a quotation that has come (.is-here) it is uncovered along the way the brush went.
 * draw(width, height)  the stroke in that room: what stroke() takes, but its seed
 * way                  which way it is uncovered: right, left, down or up
 * seed                 which of many: the same design has another stroke in each quotation of a page
 * style                custom properties for its place
 * gold                 where the brush went twice: [[from, to] across, -1 to 1, [from, to] along, 0 to 1]
 */
export function Ink({ draw, way = 'right', seed = 1, gold, style, className }) {
  const box = useRef(null);
  const [room, setRoom] = useState(null);
  useLayoutEffect(() => {
    const el = box.current;
    const nth = [...document.querySelectorAll('.quotation')].indexOf(el.closest('.quotation'));
    const measure = () => {
      const { left, right } = el.getBoundingClientRect();
      const free = (space) => Math.max(0, Math.min(OUT, Math.floor(space)));
      setRoom({ width: Math.round(el.offsetWidth), height: Math.round(el.offsetHeight), before: free(left), after: free(document.documentElement.clientWidth - right), nth });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const painted = useMemo(
    () => room?.width && room.height ? paint({ ...draw(room.width, room.height), seed: seed + room.nth * 7 }, gold) : null,
    [room?.width, room?.height, room?.nth], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const width = room && room.width + room.before + room.after;
  const height = room && room.height + 2 * OUT;
  return (
    <span className={cx('ink', className)} data-way={way} style={style} ref={box} aria-hidden="true">
      {painted && (
        <svg className="ink__paint" width={width} height={height} viewBox={`${-room.before} ${-OUT} ${width} ${height}`} style={{ margin: `${-OUT}px 0 0 ${-room.before}px` }} focusable="false">
          <path className="ink__body" d={painted.body} />
          <path className="ink__wet" d={painted.wet} />
          <path className="ink__thin" d={painted.thin} />
          {painted.gold && <path className="ink__gold" d={painted.gold} />}
        </svg>
      )}
    </span>
  );
}
