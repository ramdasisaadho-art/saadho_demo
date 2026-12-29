import { parse } from 'yaml';
import talkWords from '/content/talks/how-seva-transforms-the-seeker.yaml?raw';
import tints from '#assets/talks/tints.json';
import { TalkFilm } from '#components/talks/TalkFilm.jsx';
import { lengthToSeconds } from '#lib/talks/length.js';
import { CONTEXT } from '../../tools/shared/words.js';
import { words } from './words.js';

const ID = words.transforms.video.talk;
const { length, ...told } = parse(talkWords);
/** The talk of the video, as its card has it: { id, youtube, title, seconds, tint, … }. */
export const TALK = { ...told, id: ID, seconds: lengthToSeconds(length), tint: tints[ID] };
/** …and all that the site's TalkFilm is given of it. */
export const FILM = { talk: TALK, words: CONTEXT.words };

/**
 * The video of "How seva transforms you": the site's own film of a talk (components/talks/TalkFilm.jsx). It is as wide as the place it stands in,
 * so the page gives it its width:
 *
 *   <div style={{ maxWidth: '40rem' }}><Video /></div>
 *
 * Its words, and the address of its page, are words.transforms.video. filmRef: TalkFilm's.
 */
export default function Video({ filmRef }) {
  return <TalkFilm {...FILM} filmRef={filmRef} />;
}
