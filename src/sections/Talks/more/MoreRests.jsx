import { useBarContext } from '#components/talks/TalksContext.js';
import { letBySelf, useKept } from '#components/talks/kept.js';
import { MoreYears } from './MoreYears.jsx';
import { FootRests } from './rests/FootRests.jsx';
import { RestMarks } from './rests/RestMarks.jsx';

/**
 * The page's chapters, and a foot that goes on by itself: the films of a year stand there before one comes to them, and the
 * next year's name opens a moment after, or at a press, over all the years and the months still to come (rests/FootRests.jsx).
 * What it is given: README.md
 */
export const MoreRests = (way) => <MoreYears {...way} Foot={Foot} />;
MoreRests.jumps = true;

/** Whether they come by themselves is remembered on this device. While one searches from the bar, or what is found stands there, none do. */
function Foot(way) {
  const { bySelf } = useKept();
  const { finds, fromBar } = useBarContext().head.search;
  return <FootRests {...way} bySelf={{ isOn: bySelf, set: letBySelf, waits: finds || fromBar }} />;
}
Foot.Marks = RestMarks;
