import { cx } from '#lib/cx.js';
import { MOMENTS, PLANES, styleAt } from './hours.js';
import { useNightfall } from './useNightfall.js';
import './valley-night.css';

/** Their addresses by their names: day-sky, late-sky …, lamp-first …, moon, stars */
const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('/assets/paintings/valley/*.{avif,svg}', { query: '?url', import: 'default', eager: true })).map(([path, url]) => [path.match(/([\w-]+)\.\w+$/)[1], url]),
);

/**
 * The valley of the footer's painting, going from day to night: late light, rose, the blue hour, and a night with a thin moon and a
 * lamp in the hall. It fills what it is put into, brings the ground with it, and knows nothing of what stands over it.
 *
 *   <ValleyNight isNight={isPlaying} isSoon />     it goes there by itself, also from the middle of a way
 *   <ValleyNight at={0.4} />                       it stands at an hour: 0 is the day, 1 the night
 *
 * What else it takes: useNightfall.js. Where the painting stands, and what the page may say of that: valley-night.css. Its paintings, and how
 * they are made again: assets/paintings/valley/paint/make.mjs.
 */
export function ValleyNight({ className, ...evening }) {
  const { root, put, first, isWanted, isThere } = useNightfall(evening);
  const layer = (name) => ({ ref: put(name), style: styleAt(name, first) });
  /** moment: when it is needed. The first two are; the others can come after them */
  const picture = (name, moment, place) => (
    <img key={name} src={PICTURES[name]} alt="" draggable="false" fetchPriority={MOMENTS.indexOf(moment) > 1 ? 'low' : undefined} data-moment={moment} className={place} {...layer(name)} />
  );
  const plane = (name) => (isWanted ? MOMENTS : MOMENTS.slice(0, 1)).map((moment) => picture(`${moment}-${name}`, moment));
  return (
    <div className={cx('valley-night', isThere && 'is-there', className)} ref={root}>
      {isWanted && MOMENTS.slice(1).map((moment) => <div key={moment} className={`valley-night__ground valley-night__ground--${moment}`} {...layer(`ground-${moment}`)} />)}
      <div className="valley-night__painting">
        <div className="valley-night__sky" {...layer('clouds')}>{plane('sky')}</div>
        {isWanted && picture('stars', 'night', 'valley-night__stars')}
        {isWanted && picture('moon', 'night', 'valley-night__moon')}
        {PLANES.slice(1).map((name) => <div key={name} className={`valley-night__${name}`}>{plane(name)}</div>)}
        {isWanted && (
          <div className="valley-night__lamp" ref={put('lamp')}>
            {picture('lamp-glow', 'violet', 'valley-night__glow')}
            {picture('lamp-first', 'violet', 'valley-night__hall')}
            {picture('lamp-hall', 'violet', 'valley-night__hall')}
          </div>
        )}
      </div>
    </div>
  );
}
