import { useEffect, useRef } from 'react';
import { ms, token } from '#lib/motion.js';
import { PlayPress } from './PlayPress.jsx';
import { along, curve, part, polygon } from './shapes.js';
import './play-water.css';

const ROUND = 40;
const CUT = 15;
/** How thick the vessel is. */
const WALL = 1.05;

/*
  The vessel is in two halves from the first, that close on each other along a cut. Each goes from the foot of the cut round
  the outer side to its top, and down the cut again. Parting, a wall
  grows on both sides of it.
*/
const SAIL = [
  curve([[31, 42.2], [26.6, 44.6], [21.4, 46.9], [18.3, 46.4], [17.1, 43], [16.2, 36], [16, 30], [16.3, 23.6], [17.3, 16.6], [18.9, 13.6], [22, 13.6], [26.6, 15.8], [31, 18.4]]),
  curve([[31, 42.2], [36.6, 38.6], [42.6, 34.2], [46, 31.4], [46.5, 30], [46, 28.6], [42.4, 25.8], [36.4, 21.8], [31, 18.4]]),
];
/** Two tall cups, made by hand: neither is quite straight, and the brim is a little wider than the foot. */
const cup = (way, top, foot) => {
  const at = ([a, b]) => [30 + way * (3.4 + a), foot + b * (top - foot)];
  return [
    curve([[3.8, 0], [6, 0.02], [7.3, 0.085], [7.7, 0.2], [7.7, 0.5], [8.1, 0.8], [8.2, 0.93], [7.2, 0.985], [4, 1]].map(at)),
    curve([[4, 1], [1, 0.985], [-0.1, 0.93], [0, 0.8], [0.3, 0.5], [0.1, 0.2], [0.4, 0.085], [1.6, 0.02], [3.8, 0]].map(at)),
  ];
};
const CUPS = [cup(-1, 13.2, 47.4), cup(1, 12.8, 47)];

/** The same line, as far inside as the wall is thick. way: which side of it is inside. */
const within = (line, way) =>
  line.map(([x, y], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - (way * WALL * (b[1] - a[1])) / long, y + (way * WALL * (b[0] - a[0])) / long];
  });
const between = (from, to, by) => from.map((point, i) => point.map((own, k) => [own, [by, to[i][k] - own]]));

const TURNS = part('var(--water-parts)', 0, 0.9);
const PARTS = part('var(--water-parts)', 0.12, 1);

const HALVES = SAIL.map((sail, n) => {
  const way = n ? 1 : -1;
  const [outer, inner] = CUPS[n];
  // They lie a hair over each other there, so that no seam is seen
  const at = 31 - way * 0.22;
  const shut = along([[at, 18.4], [at, 42.2]], CUT);
  const [open, cut] = [along(outer, ROUND), along(inner, CUT)];
  const rest = along(sail, ROUND);
  // On the cut itself there is no wall until it parts: the inner line begins where the outer is
  const inRest = within(rest, way).map(([x, y], i) => [i === 0 || i === ROUND - 1 ? at : x, y]);
  const inShut = along([inRest.at(-1), inRest[0]], CUT);
  const outline = [...between(rest, open, TURNS), ...between(shut, cut, PARTS)];
  const inside = [...between(inRest, within(open, way), TURNS), ...between(inShut, within(cut, way), PARTS)];
  return { room: polygon(outline), wall: polygon([...outline, outline[0], ...inside, inside[0], outline[0]], 'evenodd, ') };
});

/** The water's edge, three waves of it and one to come, over a box of 132 by 96. */
const WAVES = Array.from({ length: 67 }, (_, i) => i / 66);
const WATER = `polygon(${WAVES.map((t) => `${(t * 100).toFixed(2)}% ${(1.1 - 1.1 * Math.cos(t * 132 * ((2 * Math.PI) / 26))).toFixed(2)}%`).join(', ')}, 100% 100%, 0% 100%)`;

/** The water sways as the vessel is moved, less each time. */
const SWAY = [0, 9, -6, 3.4, -1.6, 0].map((by) => `calc(${by}deg * var(--motion))`);

/**
 * A vessel with water in it, and the vessel is the sign: whole it is the sail, and parted it is two, with the same water in
 * both. A talk fills it. Props: PlayRing's.
 */
export function PlayWater(props) {
  const { isPlaying } = props.film;
  const waters = useRef([]);
  const was = useRef(isPlaying);
  useEffect(() => {
    if (was.current !== isPlaying) {
      for (const water of waters.current) water.animate({ rotate: isPlaying ? SWAY : SWAY.map((by) => `calc(-1 * ${by})`) }, { duration: 1.6 * ms('--dur-settle'), easing: token('--ease-calm'), composite: 'add' });
    }
    was.current = isPlaying;
  }, [isPlaying]);
  return (
    <PlayPress {...props} name="play-water">
      {HALVES.map(({ room, wall }, n) => (
        <span key={wall}>
          <span className="play-water__room" style={{ clipPath: room }}>
            <span className="play-water__level">
              <span className="play-water__sways" ref={(el) => void (waters.current[n] = el)}>
                <span className="play-water__water" style={{ clipPath: WATER }} />
              </span>
            </span>
          </span>
          <span className="play-water__wall" style={{ clipPath: wall }} />
        </span>
      ))}
    </PlayPress>
  );
}
