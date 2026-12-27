import { Fragment } from 'react';
import { MoreFoot } from './MoreFoot.jsx';
import { NewerTalks } from './NewerTalks.jsx';
import { piecesOf } from './piecesOf.js';

/* TODO(component, low): no page uses this any more, only the study's `more: button` (studies/designs.js). Move it with its CSS to src/studies/talks, with the others that
   find/PlaceLines.jsx names in its TODO, and correct more/README.md. */
/**
 * The list, and at its foot a button that adds the next talks. Gone to an older time by the bar that stays
 * (Bar.opensYears), it has the way back to newer ones over it. What it is given: README.md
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
