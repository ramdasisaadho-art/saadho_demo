import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from './Room.jsx';
import { Said } from './Said.jsx';
import { useFlow } from './useFlow.js';
import './read-flow.css';

/**
 * A few sentences in sight, in the middle under the film: they come up out of the valley's sky as he speaks, the one he says is
 * lit, and go up into the paper. By hand one reads on.
 */
function FlowSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  return (
    <Room name="flow" open={open} isAway={along.isAway} onBack={along.back} room={room} flows>
      {reading.pieces && <Said key={given.text.language} ref={list} reading={reading} isFull={along.isFree || led !== null} className="read-flow t-heading" />}
    </Room>
  );
}

export const ReadFlow = doored(FlowSheet);
