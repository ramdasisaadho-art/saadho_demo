import { useEffect } from 'react';
import { Film } from './Film.jsx';
import { TalksContext } from './TalksContext.js';
import { useTalkFilm } from './useTalkFilm.js';

/**
 * One talk's film by itself, on a page that isn't about the talks: its picture with the sign to play in its corner. Pressed, YouTube's player comes up
 * out of it. It is as wide as the place it stands in. At its end there is its picture again, and nothing more.
 * talk:    as a card of the talks has it (talksForPage, lib/talks/load.js)
 * words:   of content/site/talks.yaml, what it says: { card: { play } }
 * resume:  whether it goes on from where it was left on this device (the talks' own feature)
 * filmRef: a ref that is given the film itself, for a page that plays it from a second of its own: filmRef.current.play(second)
 */
export function TalkFilm({ talk, words, resume = false, filmRef }) {
  return (
    <TalksContext.Provider value={{ words, features: { resume } }}>
      <Played talk={talk} filmRef={filmRef} />
    </TalksContext.Provider>
  );
}

function Played({ talk, filmRef }) {
  const props = useTalkFilm(talk);
  useEffect(() => {
    if (filmRef) filmRef.current = props.film;
  });
  return <Film {...props} AtEnd={null} />;
}
