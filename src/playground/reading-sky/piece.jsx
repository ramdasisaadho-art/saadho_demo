import { ReadSky } from '#components/talks/read/ReadSky.jsx';
import { ReadSkyDusk } from '#studies/talk/ReadSkyDusk.jsx';
import { StandIn } from '../tools/shared/StandIn.jsx';
import { ReadParagraph } from './ReadParagraph.jsx';
import { ReadQuiet } from './ReadQuiet.jsx';
import { ReadSections } from './ReadSections.jsx';
import { ReadStill } from './ReadStill.jsx';
import { ReadThread } from './ReadThread.jsx';
import { ReadTimes } from './ReadTimes.jsx';

/*
  Reading what is said while the film plays: the page's own way (flow: the film, and his words running by under it, or beside it on a wide
  window), three ways to tell the time beside his words (times, still, thread), and three other ways to read that were tried with it, all in the
  same room (components/talks/read/sheet/Room.jsx).

  Looked at (December 2026), and what is taken from each:
    apple.com/newsroom/2024/03/apple-introduces-transcripts-for-apple-podcasts   the word he says is lit; a press on the text plays from there
    support.apple.com/guide/music-web-review/apdm5e4a7164/web                    lines go by; scroll them, press any, and the song goes there
    blakecrosley.com/guides/design/apple-music                                   (somebody's study of it) before and after paler, the lit one of the same size
    screensdesign.com/articles/mobile-music-lyrics-playback-ux                   a scroll asks for nothing: it only stops the going along, and there is a clear way back
    ted.com/talks                                                                16px on 24, a column of 375px beside the film; whole paragraphs, few times
    support.pocketcasts.com/knowledge-base/episode-transcripts                   the lit line is kept in sight; a press on any line goes there

  What each thing does, the same in all of them:
    the ring           plays and pauses. There is one, in the middle of the row at the film's foot, and it never moves
    a sentence         a press plays it, as in everything above
    the arrows, ← →    one sentence back or on (in `sections`, one part), and the film goes too. At rest no sound begins: what is lit is
                       where he will begin
    wheel, finger, ↑ ↓ reading on. While he speaks the film goes on by itself and a quiet way back is there; once he has come close
                       the words go along with him again. At rest there is nothing to part from: the light goes along with the hand
    paused elsewhere   where one was reading is where he will begin
    far from where the film stopped, at rest: "Go on from 9:32" takes him up there again
    space, Esc         play and pause; the field shuts, then the sheet
*/

/** "So do not take your speech lightly", what is said after it, one of the longest, and the last of them. */
const HERE = 572;
const NEXT = 575;
const LONG = 26;
const LAST = 729;

/** A way of reading in either light: { valley, dusk } (lights.jsx). */
const read = (lights) => ({ go, state, sky = 'valley', ...props }) => <StandIn key={sky} Read={lights[sky]} {...props} />;

export default {
  part: ['talk/reading'],
  tab: 'Film and words together',
  names: {
    flow: 'His words run by with the film',
    times: 'With small times in the margin',
    still: 'With one time that stands still',
    thread: 'With a thread of half minutes',
    paragraph: 'A whole paragraph, still',
    sections: 'The talk in its parts',
    quiet: 'One sentence, all of one size',
  },
  notes: {
    flow: 'The film at the left and his words at the right; they rise as he speaks, and the word he says is clay. The one the others are made from.',
    times: 'Where a new thought begins its time stands beside it, small, like the number of a verse; a press on it plays from there. Look whether you notice the words first, and the time only when you want it.',
    still: 'There is one time only. It stays where it is while the words go by, and always tells the line you are reading. Scroll the words and watch its figures.',
    thread: 'A thin thread runs along the words with a time every half a minute, so you see how long each thought takes. It is the most to look at of the three, and on a phone it leaves the words less room.',
    paragraph: 'A whole thought stands still under the film, and only the light goes along in it. Easy to read ahead in; it changes all at once when the thought is over.',
    sections: 'Over the words a line shows the parts of the talk, and the name of the one you are in. For finding one’s way in a long talk.',
    quiet: 'Only the sentence he says, with the one before and the one after, small and pale. The least to read.',
  },
  uses: { flow: '/talks/the-mask-has-become-your-identity', times: '/study/talks/the-mask-has-become-your-identity?read=sky-times' },
  tile: { state: 'playing', width: 1130 },
  on: ['paper'],
  states: {
    'on the page': { second: HERE },
    playing: { isOpen: true, second: HERE, isPlaying: true },
    'by night': { isOpen: true, second: HERE, isPlaying: true, sky: 'dusk' },
    'by night, paused': { isOpen: true, second: HERE, sky: 'dusk' },
    'by night, searching': { isOpen: true, second: HERE, sky: 'dusk', find: 'love' },
    'the next sentence': { isOpen: true, second: NEXT, isPlaying: true },
    paused: { isOpen: true, second: HERE },
    'scrolled away': { isOpen: true, second: HERE, isPlaying: true, isAway: true },
    searching: { isOpen: true, second: HERE, isPlaying: true, find: 'love' },
    'in Hindi': { isOpen: true, second: HERE, isPlaying: true, language: 'hi' },
    'a long sentence': { isOpen: true, second: LONG, isPlaying: true },
    'the beginning': { isOpen: true, second: 0 },
    'the last words': { isOpen: true, second: LAST, isPlaying: true },
    'the end': { isOpen: true, isOver: true },
  },
  ways: [['on the page', 'playing'], ['playing', 'on the page'], ['playing', 'the next sentence'], ['playing', 'paused'], ['paused', 'playing']],
  screen: true,
  wide: 'page',
  versions: { flow: read({ valley: ReadSky, dusk: ReadSkyDusk }), times: read(ReadTimes), still: read(ReadStill), thread: read(ReadThread), paragraph: read(ReadParagraph), sections: read(ReadSections), quiet: read(ReadQuiet) },
};
