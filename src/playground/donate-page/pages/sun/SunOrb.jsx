import { PICTURES } from './pictures.js';
import './sun-orb.css';

/** How a picture lies in the sun: its heart in the middle, and so large that the sun holds as much of it as it says. In parts of the sun's width. */
function lies({ width, height, heart: [x, y], holds }) {
  const scale = 1 / (holds * Math.min(width, height));
  const [w, h] = [width * scale, height * scale];
  return { width: `${w * 100}%`, left: `${(0.5 - x * w) * 100}%`, top: `${(0.5 - y * h) * 100}%` };
}

/**
 * The sun itself, one round shape with a clean edge: the photographs, and in their midst the clay sun that grows until it has taken their place.
 * How it moves: sun.css.
 */
export function SunOrb({ chosen, slides }) {
  const seen = chosen ?? 'all';
  return (
    <div className="sun-way">
      <div className="sun-sky">
        <div className="sun-orb">
          <div className="sun-orb__photos">
            {['all', ...slides.map(({ key }) => key)].map((key) => {
              const { alt, src, width, height } = PICTURES[key];
              return (
                <img
                  key={key}
                  className="sun-orb__photo"
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  style={lies(PICTURES[key])}
                  data-on={key === seen || undefined}
                  aria-hidden={key !== seen}
                  fetchPriority={key === 'all' ? 'high' : 'low'}
                  decoding="async"
                />
              );
            })}
          </div>
          <span className="sun-orb__clay" />
        </div>
      </div>
    </div>
  );
}
