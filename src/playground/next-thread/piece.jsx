import { TalksContext } from '#components/talks/TalksContext.js';
import { NextThread } from '#studies/talk/NextThread.jsx';
import samples from './sample.json';


/* The words, as content/site/talks.yaml has them; `thread` are drafts */
const words = {
  list: { seconds: 'sec', minutes: 'min', hours: 'h', inHindi: 'in Hindi' },
  talk: { next: 'Close to this talk' },
  next: { fullTalk: 'The full talk, {length}' },
  thread: { own: 'This talk', before: 'The talk before', after: 'The talk after', name: 'The talks on {subject}, through the years' },
};
const context = { words, features: {} };

const drawn = (look) => ({ go, state, ...props }) => (
  <TalksContext.Provider value={context}>
    <div style={{ maxWidth: 840, marginInline: 'auto' }}>
      <NextThread key={state} {...samples[state]} words={words} base="/study/talks" look={look} />
    </div>
  </TalksContext.Provider>
);

export default {
  part: ['talk/after'],
  tab: 'Through the years',
  names: { held: 'Thread hangs under the video', across: 'Thread crosses the video', level: 'Thread runs straight' },
  notes: {
    held: 'The talks of one subject are beads on a thread, by year, and it hangs under the video. Pull the thread, or press a bead, to go through the years.',
    across: 'The thread crosses the foot of the picture, so video and beads are one thing. It takes less height; look whether the beads can be seen on the picture.',
    level: 'The thread is straight and stands still, with every bead and year in sight; only the light goes along it. The easiest to read, the least like a mala.',
  },
  about: 'What comes after a talk: its subject as a mala through the years.',
  uses: { held: '/study/talks/the-mask-has-become-your-identity?next=thread' },
  tile: { width: 1000, height: 740 },
  on: ['paper'],
  states: Object.fromEntries(Object.keys(samples).map((name) => [name, {}])),
  screen: true,
  wide: true,
  versions: { held: drawn('held'), across: drawn('across'), level: drawn('level') },
};
