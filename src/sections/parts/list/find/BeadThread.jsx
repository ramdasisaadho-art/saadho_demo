import rimLeft from '#assets/marks/bead-rim-left.svg?url';
import rimMiddle from '#assets/marks/bead-rim-middle.svg?url';
import rimRight from '#assets/marks/bead-rim-right.svg?url';
import threadEnd from '#assets/marks/bead-thread-end.svg?url';
import thread from '#assets/marks/bead-thread.svg?url';
import '../look.css';
import './bead-thread.css';

const Gold = () => (
  <>
    <span className="bead-thread__foot" aria-hidden="true" />
    <span className="bead-thread__rim" aria-hidden="true" />
  </>
);

const shape = (url) => `url("${url}")`;

/**
 * A row's look (BeadRow, `look`): the beads are strung on one gold thread, and it is wound round the one that is lit.
 * Chosen anew, it runs along the row from rim to rim, through those between. Drawn by the brush, in pieces: the rim's two
 * ends keep their round whatever is written on the bead, and only what is between them is drawn out.
 */
export const STRUNG = {
  className: 'bead-thread',
  style: {
    '--rim-left': shape(rimLeft),
    '--rim-middle': shape(rimMiddle),
    '--rim-right': shape(rimRight),
    '--thread': shape(thread),
    '--thread-end': shape(threadEnd),
  },
  Light: Gold,
};
