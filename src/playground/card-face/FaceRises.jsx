import { FaceTells } from './FaceTells.jsx';
import './face-rises.css';

/**
 * What stands under a card's film, and rises to the top in one piece as the card is opened, for there is what is read.
 * children: what stands first in both, its title;  shut: what the closed card shows of the words, or in their place
 * tells:    FaceTells' own
 */
export function FaceRises({ face, shut, tells, children }) {
  return (
    <div className="face-rises face__moves">
      {children}
      <div className="face-rises__slot">
        <div className="face-rises__words" inert={!face.isOpen}>
          <FaceTells face={face} {...tells} />
        </div>
        {shut}
      </div>
    </div>
  );
}
