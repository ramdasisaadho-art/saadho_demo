import { Photo } from '#components/Photo.jsx';
import { CAUSES, GIVING } from './pictures.js';
import './ease-third-camera.css';

/**
 * The photograph, and the eye that looks at it. It waits in the window while the page goes on, and what it shows goes with the scroll: first the gift,
 * close, then all of the giving (ease-third.css). Over it lies the photograph of what one has chosen to give to, as long as the first screen is there, and
 * the dusk the first screen's words stand on: at its foot and head, and at its side, where it begins.
 * slides: words.js;  cause: the key of the one chosen, or null
 */
export function EaseThirdCamera({ slides, cause }) {
  return (
    <div className="ease-third-camera">
      <div className="ease-third-camera__window">
        <Photo className="ease-third-camera__photo" photo={GIVING} eager fetchPriority="high" />
        <div className="ease-third-camera__causes">
          {slides.map(({ key }) => (
            <div key={key} className="ease-third-camera__cause" data-scene={key} data-on={key === cause ? '' : undefined}>
              <Photo photo={{ ...CAUSES[key], alt: key === cause ? CAUSES[key].alt : '' }} eager fetchPriority="low" />
            </div>
          ))}
        </div>
        <div className="ease-third-camera__side" />
        <div className="ease-third-camera__dusk" />
      </div>
    </div>
  );
}
