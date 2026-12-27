import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from './Room.jsx';
import { Said } from './Said.jsx';
import { useFlow } from './useFlow.js';
import './read-beside.css';

/**
 * The film at the left, the words at its right, one wide valley under both: a page to read on in, with him beside it. Where the
 * window is narrow or upright the words stand under the film.
 */
function BesideSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  return (
    <Room name="beside" open={open} isAway={along.isAway} onBack={along.back} room={room} flows>
      {reading.pieces && <Said key={given.text.language} ref={list} reading={reading} isFull={along.isFree || led !== null} hasTimes className="read-beside t-highlight" />}
    </Room>
  );
}

export const ReadBeside = doored(BesideSheet);
