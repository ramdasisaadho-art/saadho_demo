import { Ornament } from '#components/icons/Ornament.jsx';
import './how-far.css';

/** How far one is in an article: a thread of the brush along the header's foot, drawn on as one reads, and a bead at its end. It is the
    scroll that draws it (how-far.css); a browser that can't has none. */
export const HowFar = () => (
  <div className="how-far" aria-hidden="true">
    <div className="how-far__thread">
      <Ornament name="bead" className="how-far__bead" />
    </div>
  </div>
);
