import { useMemo } from 'react';
import { cx } from '#lib/cx.js';
import { Room } from './Room.jsx';
import { Said } from './Said.jsx';
import { timesOf } from './timesOf.js';
import { useFlow } from './useFlow.js';
import './flow-sheet.css';

/** In the place of his words, until they are there. They come by their light, and if they don't, it says so. */
const Awaited = ({ words, isLost }) => (
  <p key={isLost ? 'lost' : 'coming'} className={cx('flow-sheet__awaited t-body-s arrive', isLost && 'is-lost')} role="status">
    {isLost ? words.lost : words.coming}
  </p>
);

/** A talk so long has times like 1:02:35. */
const HOUR = 3600;

/**
 * The page's own way of reading what is said: the film in the open paper over the footer's valley, and his words running by, under it,
 * or beside it where the window is wide (flow-sheet.css). The sentence he says is lit and stays at one height; by hand one reads on.
 * Given: README.md, with what the door hands on (useReadingSheet.js);  hour: one of the evening's, at which it stands (useRoomLight.js)
 * hasTimes: where something new begins its time stands beside it, small, and any other sentence's comes with the pointer
 */
export function FlowSheet({ hasTimes = false, ...given }) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  const { pieces } = reading;
  const times = useMemo(() => (hasTimes && pieces ? timesOf(pieces) : undefined), [hasTimes, pieces]);
  return (
    <Room name="flow" open={open} isAway={along.isAway} onBack={along.back} room={room} flows>
      {!pieces && <Awaited words={given.words} isLost={given.text.isLost} />}
      {pieces && (
        <Said key={given.text.language} ref={list} reading={reading} isFull={along.isFree || led !== null} hasTimes times={times} className={cx('flow-sheet t-highlight', times && 'flow-sheet--timed', times && given.talk.seconds >= HOUR && 'flow-sheet--hours')} />
      )}
    </Room>
  );
}

export default FlowSheet;
