import { useEffect, useState } from 'react';
import { GIFTS, GIVER } from './pictures.js';
import './clear-leaf.css';

/** The other photographs are fetched once the first is there, or after this long. */
const REST_AFTER_MS = 2500;

/**
 * The leaf that turns by the scroll: on its front what is given, on its back the one who gives. What one chooses to give to brings its own photograph, drawn
 * over the page's own from the right with a clean edge, and drawn away again when it is let go.
 * causes: their keys;  cause: the one chosen, or null
 */
export function ClearLeaf({ causes, cause }) {
  const [hasRest, setRest] = useState(false);
  useEffect(() => {
    const wait = setTimeout(() => setRest(true), REST_AFTER_MS);
    return () => clearTimeout(wait);
  }, []);
  return (
    <div className="clear-stage">
      <div className="container clear-spread">
        <div className="clear-leaf">
          <div className="clear-face clear-face--front" data-chosen={cause ? '' : undefined}>
            <Picture {...GIFTS.page} isHidden={!!cause} fetchPriority="high" onLoad={() => setRest(true)} />
            {causes.map((key) => (
              <div key={key} className="clear-over" data-on={key === cause || undefined}>
                <div className="clear-over__in">{(hasRest || key === cause) && <Picture {...GIFTS[key]} isHidden={key !== cause} />}</div>
              </div>
            ))}
            <span className="clear-face__shade" aria-hidden="true" />
          </div>
          <div className="clear-face clear-face--back">
            <Picture {...GIVER} />
            <span className="clear-face__shade" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

const Picture = ({ photo: { src, alt, width, height }, tall, wide, isHidden, ...rest }) => (
  <img className="clear-picture" src={src} alt={isHidden ? '' : alt} width={width} height={height} style={{ '--tall': tall, '--wide': wide }} decoding="async" {...rest} />
);
