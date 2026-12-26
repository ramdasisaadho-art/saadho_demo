import './leaves.css';

/**
 * Several short texts in one place, one of them on show; turned on or back, it goes out at one side as the
 * next comes in at the other. The place is as high as the longest from the start, so nothing under it moves.
 * leaves: what is on each;  here: which is on show
 */
export const Leaves = ({ leaves, here, id }) => (
  <div className="leaves" id={id}>
    {leaves.map((leaf, n) => (
      <div key={n} className="leaves__leaf" data-is={n === here ? 'here' : n < here ? 'turned' : 'to-come'} inert={n !== here}>
        {leaf}
      </div>
    ))}
  </div>
);
