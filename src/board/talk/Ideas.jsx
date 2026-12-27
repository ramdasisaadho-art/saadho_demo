import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { addressOfKept } from '../../tasks/keptPictures.js';
import { pictureAt } from '../../tasks/Pictures.jsx';
import { Viewer } from '../../tasks/Viewer.jsx';
import './ideas.css';

/** Pictures of ideas, small in a row; a press shows one large, and each can be taken off. onTakeOff(file) */
export function Ideas({ pictures, onTakeOff }) {
  const [large, setLarge] = useState(null);
  const all = pictures.map((one) => ({ ...one, list: 'references' }));
  const there = all.filter(({ isMissing, comes }) => !isMissing && !comes);
  return (
    <div>
      <h3 className="ideas__name t-meta">Pictures of ideas</h3>
      <ul className="ideas">
        {all.map((one, i) => (
          <li key={one.comes ?? one.file} className="ideas__one">
            {one.isMissing
              ? <span className="ideas__gone t-meta">Not there</span>
              : (
                <button type="button" className="ideas__open" disabled={Boolean(one.comes)} aria-label={`Larger: ${one.says || `picture ${i + 1}`}`} onClick={(e) => setLarge({ i: there.indexOf(one), from: e.currentTarget })}>
                  {one.comes ? addressOfKept(one.comes) && <img src={addressOfKept(one.comes)} alt="" /> : <img src={pictureAt(one)} alt="" decoding="async" />}
                </button>
              )}
            {!one.comes && <button type="button" className="ideas__off" aria-label={`Take off ${one.says || `picture ${i + 1}`}`} onClick={() => onTakeOff(one.file)}><PenIcon name="close" /></button>}
          </li>
        ))}
      </ul>
      {large && <Viewer pictures={there} first={large.i} from={large.from} onClose={() => setLarge(null)} />}
    </div>
  );
}
