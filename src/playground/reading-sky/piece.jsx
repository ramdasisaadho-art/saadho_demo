import { ReadSky } from '#components/talks/read/ReadSky.jsx';
import { ReadSkyDusk } from '#studies/talk/ReadSkyDusk.jsx';
import { StandIn } from '../tools/shared/StandIn.jsx';
import { ReadBeside } from './ReadBeside.jsx';
import { ReadFlow } from './ReadFlow.jsx';
import { ReadParagraph } from './ReadParagraph.jsx';
import { ReadQuiet } from './ReadQuiet.jsx';
import { ReadSections } from './ReadSections.jsx';

/*
  Reading what is said while the film plays: the page's own way (now) and five others.

  Looked at (December 2026), and what is taken from each:
    apple.com/newsroom/2024/03/apple-introduces-transcripts-for-apple-podcasts   the word he says is lit; a press on the text plays from there
    support.apple.com/guide/music-web-review/apdm5e4a7164/web                    lines go by; scroll them, press any, and the song goes there
    blakecrosley.com/guides/design/apple-music                                   (somebody's study of it) before and after paler, the lit one of the same size
    screensdesign.com/articles/mobile-music-lyrics-playback-ux                   a scroll asks for nothing: it only stops the going along, and there is a clear way back
    ted.com/talks                                                                16px on 24, a column of 375px beside the film; whole paragraphs, few times
    support.pocketcasts.com/knowledge-base/episode-transcripts                   the lit line is kept in sight; a press on any line goes there

  What each thing does, the same in all five:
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
    now: 'One sentence, as it is now',
    flow: 'Sentences come up out of the sky',
    paragraph: 'A whole paragraph, still',
    sections: 'The talk in its parts',
    beside: 'Film left, words right',
    quiet: 'One sentence, all of one size',
  },
  uses: { now: '/talks/the-mask-has-become-your-identity' },
  tile: { state: 'playing' },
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
  versions: { now: read({ valley: ReadSky, dusk: ReadSkyDusk }), flow: read(ReadFlow), paragraph: read(ReadParagraph), sections: read(ReadSections), beside: read(ReadBeside), quiet: read(ReadQuiet) },
};
