import moon from '#assets/paintings/valley/moon.svg?raw';
import stars from '#assets/paintings/valley/stars.svg?raw';
import { cx } from '#lib/cx.js';
import { useNightfall } from './useNightfall.js';
import './valley-night.css';

/** Their addresses by their names: day-sky, late-sky …, lamp-first … */
const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('/assets/paintings/valley/*.avif', { query: '?url', import: 'default', eager: true })).map(([path, url]) => [path.match(/([\w-]+)\.\w+$/)[1], url]),
);

/**
 * The valley of the footer's painting, going from day to night: over a rose hour into a night with a thin moon and a lamp in the hall. It
 * fills what it is put into, brings the ground with it, and knows nothing of what stands over it.
 *
 *   <ValleyNight isNight={isPlaying} isSoon />     it goes there by itself, also from the middle of a way
 *   <ValleyNight at={0.4} />                       it stands at an hour: 0 is the day, 1 the night
 *   <ValleyNight at={0.4} isWhole />               through all the hours there are paintings of, late light and the blue hour too: led by hand
 *
 *   <ValleyNight at={1} isBare isLit={isGiven} />  on the page's own ground, its hall dark until it is lit
 *
 * isLit: whether the lamp may burn once it is dark, and the stars come: false holds them back, and when it turns true they come after one another
 * behind: what stands in its sky, behind the mountains: laid out as wide and as high as the whole room. It is there before the painting has come
 * What else it takes: useNightfall.js. Where the painting stands, and what the page may say of that: valley-night.css. Its paintings, and how
 * they are made again: assets/paintings/valley/paint/make.mjs.
 */
export function ValleyNight({ className, isLit = true, behind, ...evening }) {
  const { hours, root, put, first, isWanted, isThere, isDark } = useNightfall(evening);
  const layer = (name) => ({ ref: put(name), style: hours.styleAt(name, first) });
  /** What isn't the day's comes to be seen once it is drawn (useNightfall.js, drawnAhead) */
  const evenings = ({ style, ...rest } = {}) => ({ ...rest, 'data-evening': '', style: { ...style, visibility: 'hidden' } });
  const picture = (name, props) => <img key={name} src={PICTURES[name]} alt="" draggable="false" {...props} />;
  const plane = (name) => (isWanted ? hours.planes[name] : ['day']).map((moment) => picture(`${moment}-${name}`, moment === 'day' ? layer(`day-${name}`) : evenings(layer(`${moment}-${name}`))));
  const byNight = (name, part) => picture(name, evenings({ className: `valley-night__${part} valley-night__by-night` }));
  // Not an <img>: once an SVG has come as a picture, Safari styles every sentence anew at the next change of the page, and that is the press on play
  const drawn = (svg, part) => <div className={`valley-night__${part} valley-night__by-night`} aria-hidden="true" {...evenings()} dangerouslySetInnerHTML={{ __html: svg }} />;
  return (
    <div className={cx('valley-night', isThere && 'is-there', isDark && 'is-dark', !isLit && 'is-unlit', evening.isBare && 'valley-night--bare', behind && 'valley-night--behind', className)} ref={root}>
      {isWanted && !evening.isBare && hours.planes.sky.slice(1).map((moment) => <div key={moment} className={`valley-night__ground valley-night__ground--${moment}`} {...evenings(layer(`ground-${moment}`))} />)}
      <div className="valley-night__painting">
        <div className="valley-night__sky" {...layer('clouds')}>{plane('sky')}</div>
        {isWanted && drawn(stars, 'stars')}
        {isWanted && drawn(moon, 'moon')}
        {behind && <div className="valley-night__behind">{behind}</div>}
        <div className="valley-night__peaks">{plane('peaks')}</div>
        <div className="valley-night__land">{plane('land')}</div>
        {isWanted && (
          <div className="valley-night__lamp" ref={put('lamp')}>
            {byNight('lamp-glow', 'glow')}
            {byNight('lamp-first', 'flame')}
            {byNight('lamp-hall', 'hall')}
          </div>
        )}
      </div>
    </div>
  );
}
