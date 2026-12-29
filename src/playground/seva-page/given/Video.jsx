import { useEffect } from 'react';
import { parse } from 'yaml';
import talkWords from '/content/talks/how-seva-transforms-the-seeker.yaml?raw';
import tints from '#assets/talks/tints.json';
import { Film } from '#components/talks/Film.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { lengthToSeconds } from '#lib/talks/length.js';
import { CONTEXT } from '../../tools/shared/words.js';
import { words } from './words.js';

const ID = words.transforms.video.talk;
const { length, ...told } = parse(talkWords);
/** The talk of the video, as its card has it: { id, youtube, title, seconds, tint, … }. */
export const TALK = { ...told, id: ID, seconds: lengthToSeconds(length), tint: tints[ID] };

/**
 * The video of "How seva transforms you": the site's own film of a talk, its picture with the sign to play in its corner. Pressed, YouTube's
 * player comes up out of it. It is as wide as the place it stands in, so the page gives it its width:
 *
 *   <div style={{ maxWidth: '40rem' }}><Video /></div>
 *
 * Its words, and the address of its page, are words.transforms.video.
 *
 * filmRef: a ref that is given the film itself, for a page that plays it from a second of its own: `filmRef.current.play(second)`. Left out, it is as above.
 */
export default function Video({ filmRef }) {
  return (
    <TalksContext.Provider value={CONTEXT}>
      <Played filmRef={filmRef} />
    </TalksContext.Provider>
  );
}

function Played({ filmRef }) {
  const props = useTalkFilm(TALK);
  useEffect(() => {
    if (filmRef) filmRef.current = props.film;
  });
  return <Film {...props} AtEnd={null} />;
}
