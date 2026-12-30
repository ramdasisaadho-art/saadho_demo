import { GoldDust } from '#sections/parts/GoldDust.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { WITHIN } from './pictures.js';
import './eyes-her.css';

/** Behind the lids: the one who gives, her eyes closed. She comes out of the dark by light alone, first her face, then what is round her. */
export function EyesHer() {
  return (
    <div className="eyes-her">
      <div className="eyes-her__light" aria-hidden="true"><Lamplight lit /></div>
      <img className="eyes-her__img" {...WITHIN} decoding="async" />
      <div className="eyes-her__night" aria-hidden="true" />
      <div className="eyes-her__dust" aria-hidden="true"><GoldDust lit seed={5} count={9} /></div>
    </div>
  );
}
