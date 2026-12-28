import { useBarContext, useListContext } from '#components/ListContext.js';
import { letBySelf, useKept } from '#components/talks/kept.js';
import { MoreYears } from './MoreYears.jsx';
import { FootRests } from './rests/FootRests.jsx';
import { RestMarks } from './rests/RestMarks.jsx';

/**
 * The page's chapters, and a foot whose name opens the next films at a press, over all the years and the months still to come;
 * or, for whoever turns that on, they come by themselves before one gets there (rests/FootRests.jsx).
 * What it is given: README.md
 */
export const MoreRests = (way) => <MoreYears {...way} Foot={Foot} />;
MoreRests.jumps = true;
MoreRests.comesBySelf = true;

/** The same foot under a list too short for chapters: only the bar that stays has its years. */
export const MoreOn = (way) => <MoreYears {...way} times={NONE} Foot={Foot} />;
MoreOn.jumps = true;
MoreOn.comesBySelf = true;
const NONE = [];

/** They come by themselves only once that is turned on, which this device remembers. While one searches from the bar, or what is found stands there, none do. */
function Foot(way) {
  const comesBySelf = useKept((kept) => kept.comesBySelf);
  const { finds, fromBar } = useBarContext().head.search;
  const { stillOf } = useListContext();
  return <FootRests {...way} preload={stillOf} bySelf={{ isOn: comesBySelf, set: letBySelf, waits: finds || fromBar }} />;
}
Foot.Marks = RestMarks;
