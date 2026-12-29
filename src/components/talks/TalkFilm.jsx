import { useEffect, useMemo, useRef } from 'react';
import { isPlainClick } from '#lib/links.js';
import { Film } from './Film.jsx';
import { waysOnRow } from './rows/useRowWay.jsx';
import { TalksContext } from './TalksContext.js';
import { useTheater } from './theater/useTheater.jsx';
import { usePlaying } from './usePlaying.js';
import './talk-film.css';

const NONE = {};
const asItIs = (drawn) => drawn;

/**
 * One talk's film by itself, on a page that isn't about the talks: its picture with the sign to play in its corner. Pressed, YouTube's player comes up
 * out of it. It is as wide as the place it stands in. At its end there is its picture again, and nothing more.
 * With the feature "read" it has the talks' own way into the theater (theater/README.md) as well: beside play, and under it while it plays. That lies over
 * the page, and one always comes back to it here.
 * talk:     as a card of the talks has it (listedTalks, lib/talks/listed.js)
 * words, features: of content/site/talks.yaml, what it says and what it has (filmWords, lib/talks/filmWords.js, has those the theater needs). Without
 *           features, { card: { play } } are all the words there are to say
 * line(way): what stands under it, while it doesn't play. way: the props of a link in it that leads into the theater, or undefined where there is none
 * filmRef:  a ref that is given the film itself, for a page that plays it from a second of its own: filmRef.current.play(second)
 */
export function TalkFilm({ words, features = NONE, ...played }) {
  const context = useMemo(() => ({ words, features }), [words, features]);
  return (
    <TalksContext.Provider value={context}>
      <Played {...played} />
    </TalksContext.Provider>
  );
}

function Played({ talk, line, filmRef }) {
  const box = useRef(null);
  const playing = usePlaying(talk);
  const { isOn, isOver } = playing;
  const { film } = playing.film;
  // What its end shows in the theater leads on to another talk: it stays there
  const theater = useTheater({ talk, playing, from: playing.film.from, box, leadsBack: true, card: { comesOut: () => film.isOver && film.stop() } });
  const isUp = Boolean(theater?.isUp);
  const { stop } = film;
  useEffect(() => {
    if (isOver && !isUp) stop();
  }, [isOver, isUp, stop]);
  useEffect(() => {
    if (filmRef) filmRef.current = film;
  });

  const { sign, under = asItIs } = theater ? waysOnRow({ talk, isOpen: true, isOn }, theater) : NONE;
  return (
    <>
      <div className="talk-film" data-talk={talk.id}>
        <div ref={box}>
          <Film {...playing.film} AtEnd={isUp ? undefined : null}>
            {sign}
          </Film>
        </div>
      </div>
      {under(line?.(theater ? linkInto(theater.to()) : undefined))}
      {theater?.drawn}
    </>
  );
}

/** A link to the talk's page is one still, for whoever opens it elsewhere. */
const linkInto = ({ onClick, ...way }) => ({
  ...way,
  onClick(e) {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    onClick(e);
  },
});
