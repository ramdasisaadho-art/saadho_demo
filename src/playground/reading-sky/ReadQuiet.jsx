import { useMemo } from 'react';
import { GivesWay } from './GivesWay.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from '#components/talks/read/sheet/Room.jsx';
import { Sentence, sentenceOf } from '#components/talks/read/sheet/Sentence.jsx';
import { useTurning, useTurns } from './useTurns.js';
import './read-quiet.css';

/** So many letters of the sentence before and after have room on their line: on a window, and on a phone. */
const ROOM = { wide: 58, narrow: 38 };

/**
 * One sentence in the open sky, as it was, put right: of one size, whatever its length, and over and under it a line of what was
 * said before it and of what comes. A press on either goes there.
 */
function QuietSheet(given) {
  const turning = useTurning(given);
  const { open, room } = turning;
  const { reading, led } = open;
  const { pieces, press } = reading;
  const { language } = given.text;
  const firsts = useMemo(() => pieces?.map((_, n) => n) ?? null, [pieces]);
  const { at, isAway, back } = useTurns(turning, firsts);
  const line = (n, cut, label) => (
    <GivesWay name={`${language} ${n}`} lang={language} className="read-quiet__line t-body-s">
      {pieces[n] && (
        <button type="button" data-yields onClick={() => press(n)}>
          <span className="visually-hidden">{label}: </span>
          <span className="read-quiet__wide">{cut(pieces[n].text, ROOM.wide)}</span>
          <span className="read-quiet__narrow" aria-hidden="true">{cut(pieces[n].text, ROOM.narrow)}</span>
        </button>
      )}
    </GivesWay>
  );
  return (
    <Room name="quiet" open={open} isAway={isAway && led === null} onBack={back} room={room}>
      {pieces && (
        <div className="read-quiet">
          {line(at - 1, endOf, given.words.before)}
          <GivesWay name={`${language} ${at}`} className="read-quiet__said no-bar t-heading" lang={language}>
            <Sentence as="p" {...sentenceOf(reading, at)} />
          </GivesWay>
          {line(at + 1, beginningOf, given.words.next)}
        </div>
      )}
    </Room>
  );
}

export const ReadQuiet = doored(QuietSheet);

/** Its last words, or its first, as many as have room; where it is longer it says so. */
const endOf = (text, room) => {
  if (text.length <= room) return text;
  const from = text.indexOf(' ', text.length - room);
  return `…${text.slice(from + 1)}`;
};
const beginningOf = (text, room) => (text.length <= room ? text : `${text.slice(0, text.lastIndexOf(' ', room)).replace(/[\s,;:—–-]+$/, '')}…`);
