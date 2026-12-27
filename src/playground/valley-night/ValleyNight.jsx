import { cx } from '#lib/cx.js';
import { GROUNDS } from './grounds.js';
import { MOMENTS, PLANES, styleAt } from './hours.js';
import { useNightfall } from './useNightfall.js';
import './valley-night.css';

/** Their addresses by their names: day-sky, late-sky …, lamp-first …, moon, stars */
const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('./pictures/*', { query: '?url', import: 'default', eager: true })).map(([path, url]) => [path.match(/([\w-]+)\.\w+$/)[1], url]),
);

/**
 * The valley of the footer's painting, going from day to night: late light, rose, the blue hour, and a night with a thin moon and a
 * lamp in the hall. It fills what it is put into, brings the ground with it, and knows nothing of what stands over it.
 *
 *   <ValleyNight isNight={isPlaying} isSoon />     it goes there by itself, also from the middle of a way
 *   <ValleyNight at={0.4} />                       it stands at an hour: 0 is the day, 1 the night
 *
 * What else it takes: useNightfall.js. Where the painting stands, and what the page may say of that: valley-night.css. What the ground is in
 * each moment: grounds.js. Its paintings are made by paint/make.mjs.
 */
export function ValleyNight({ className, ...evening }) {
  const { root, put, first, isWanted, isThere } = useNightfall(evening);
  const layer = (name) => ({ ref: put(name), style: styleAt(name, first) });
  const picture = (name, place) => <img key={name} src={PICTURES[name]} alt="" draggable="false" className={place} {...layer(name)} />;
  const plane = (name) => (isWanted ? MOMENTS : MOMENTS.slice(0, 1)).map((moment) => picture(`${moment}-${name}`));
  const ground = (moment) => {
    const { ref, style } = layer(`ground-${moment}`);
    return <div key={moment} className="valley-night__ground" ref={ref} style={{ ...style, backgroundColor: GROUNDS[moment] }} />;
  };
  return (
    <div className={cx('valley-night', isThere && 'is-there', className)} ref={root}>
      {isWanted && MOMENTS.slice(1).map(ground)}
      <div className="valley-night__painting">
        {isWanted && picture('stars', 'valley-night__stars')}
        <div className="valley-night__sky" {...layer('clouds')}>{plane('sky')}</div>
        {isWanted && picture('moon', 'valley-night__moon')}
        {PLANES.slice(1).map((name) => <div key={name} className={`valley-night__${name}`}>{plane(name)}</div>)}
        {isWanted && (
          <div className="valley-night__lamp" ref={put('lamp')}>
            {picture('lamp-glow', 'valley-night__glow')}
            {picture('lamp-first', 'valley-night__hall')}
            {picture('lamp-hall', 'valley-night__hall')}
          </div>
        )}
      </div>
    </div>
  );
}
