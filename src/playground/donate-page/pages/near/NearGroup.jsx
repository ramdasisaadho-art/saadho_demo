import { NearCut } from './NearCut.jsx';
import './near-group.css';

/**
 * Those who stand for a cause, on their whole photograph, which is not seen (`--near-world` 0) until it comes back round them (1). It lies where it does at the thank-you;
 * giveMoves.js brings it to wherever its people are to stand meanwhile.
 * cause: its key;  cut: of GROUPS (cuts.js);  world: the photograph (photos.js)
 */
export function NearGroup({ cause, cut, world }) {
  return (
    <div className="near-group" data-key={cause} style={{ '--ratio': cut.ratio }}>
      <img className="near-group__world" src={world.src} alt={world.alt} decoding="async" draggable="false" />
      <NearCut cut={cut} eager />
    </div>
  );
}
