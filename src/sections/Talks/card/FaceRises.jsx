import { FaceTells } from './FaceTells.jsx';
import './face-rises.css';

/**
 * What stands under a card's film, and rises to the top in one piece as the card is opened, for there is what is read.
 * children: what stands first in both, its title;  shut: what the closed card shows of the words, or in their place
 * read:     what is read on the open card, as high as its place; if not said, all that is told of the talk (FaceTells)
 * tells:    FaceTells' own
 */
export function FaceRises({ face, shut, read, tells, children }) {
  return (
    <div className="face-rises face__moves" data-lights="1">
      {children}
      <div className="face-rises__slot">
        <div className="face-rises__words" inert={!face.isOpen}>
          {read ?? <FaceTells face={face} {...tells} />}
        </div>
        {shut}
      </div>
    </div>
  );
}
