import { Fragment } from 'react';
import { MoreFoot } from '#sections/Talks/more/MoreFoot.jsx';
import { NewerTalks } from '#sections/Talks/more/NewerTalks.jsx';
import { piecesOf } from '#sections/Talks/more/piecesOf.js';

/**
 * The list, and at its foot a button that adds the next talks. Gone to an older time by the bar that stays
 * (Bar.opensYears), it has the way back to newer ones over it. What it is given: src/sections/Talks/more/README.md
 */
export function MoreButton({ draw, ...way }) {
  return (
    <>
      <NewerTalks {...way} />
      {piecesOf(way.talks, way.began, false).map(({ key, talks }) => (
        <Fragment key={key}>{draw(talks)}</Fragment>
      ))}
      <MoreFoot {...way} />
    </>
  );
}
