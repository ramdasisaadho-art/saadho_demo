import { letBySelf, useKept } from '#components/talks/kept.js';
import { MoreYears } from '#sections/Talks/more/MoreYears.jsx';
import { FootRests } from './rests/FootRests.jsx';
import { RestMarks } from './rests/RestMarks.jsx';

/**
 * The page's chapters, and a foot that goes on by itself and then rests: at the name of the month or the year that comes
 * next, which one presses, over all the years and the months still to come (rests/FootRests.jsx).
 * What it is given: src/sections/Talks/more/README.md
 */
export const MoreRests = (way) => <MoreYears {...way} Foot={Foot} />;
MoreRests.jumps = true;

/** Whether they come by themselves is remembered on this device. */
function Foot(way) {
  const { bySelf } = useKept();
  return <FootRests {...way} bySelf={{ isOn: bySelf, set: letBySelf }} />;
}
Foot.Marks = RestMarks;
