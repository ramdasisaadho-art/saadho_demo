import { Room } from './Room.jsx';
import { Said } from './Said.jsx';
import { useFlow } from './useFlow.js';
import './flow-sheet.css';

/**
 * The page's own way of reading what is said: the film in the open paper over the footer's valley, and his words running by, under it,
 * or beside it where the window is wide (flow-sheet.css). The sentence he says is lit and stays at one height; by hand one reads on.
 * Given: README.md, with what the door hands on (useReadingSheet.js);  sky: what it is read under (skies.css), `valley` if not told
 */
export function FlowSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  return (
    <Room name="flow" open={open} isAway={along.isAway} onBack={along.back} room={room} flows>
      {reading.pieces && <Said key={given.text.language} ref={list} reading={reading} isFull={along.isFree || led !== null} hasTimes className="flow-sheet t-highlight" />}
    </Room>
  );
}

export default FlowSheet;
