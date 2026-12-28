import { parse } from 'yaml';
import talksWords from '/content/site/talks.yaml?raw';
import { TalksContext } from '#components/talks/TalksContext.js';
import { AskedVoice } from '#studies/talk/AskedVoice.jsx';
import { AskedList } from './AskedList.jsx';
import talks from './talks.json';

const words = parse(talksWords);
const context = { words, features: words.features };

const near = (Asked) => ({ of = 'a plain reason' }) => (
  <TalksContext.Provider value={context}>
    <div style={{ maxWidth: '52.5rem', marginInline: 'auto' }}>
      <Asked key={of} asked={talks[of].asked.map((one) => ({ ...one, href: `/talks/${one.talk.id}` }))} />
    </div>
  </TalksContext.Provider>
);

export default {
  part: ['talk/after'],
  tab: 'Questions',
  names: { voice: 'Questions left, video right', flames: 'Video unfolds under its question', paper: 'Folded papers' },
  notes: {
    voice: 'The questions stay at the left, and the video at the right changes with the one you press. Nothing moves up or down.',
    flames: 'The video opens under its own question, and the others make room. Watch the small flames: the one that is open burns.',
    paper: 'Each question is a folded paper. The clearest that it can be opened, and the heaviest to look at.',
  },
  about: 'Questions other seekers brought. One is pressed, and the video that answers it unfolds under it.',
  uses: { voice: '/study/talks/the-mask-has-become-your-identity?next=asked' },
  tile: { width: 900 },
  on: ['paper', 'sand'],
  states: Object.fromEntries(['a plain reason', 'goes on', 'in Hindi', 'long titles'].map((of) => [of, { of }])),
  wide: true,
  versions: { flames: near((props) => <AskedList look="flames" {...props} />), paper: near((props) => <AskedList look="paper" {...props} />), voice: near(AskedVoice) },
};
