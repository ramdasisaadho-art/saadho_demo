import valley from '#assets/paintings/valley-at-dusk.webp?url';
import './sky.css';

/** The piece of the painted dawn the talks' subjects lie on, at its real size and place, and a piece of the page's paper under it.
    night, paper: what lies on each */
export const Sky = ({ night, paper }) => (
  <div className="lit-bead-sky">
    <div className="lit-bead-sky__night" data-nav="dark" style={{ '--valley': `url("${valley}")` }}>{night}</div>
    <div className="lit-bead-sky__paper" data-on="paper">{paper}</div>
  </div>
);
